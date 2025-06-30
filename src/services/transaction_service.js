const { sequelize, transaction, transaction_item, member, product, membership_type, customer, instructor, class_package, class_template } = require("../models");
const { v4: uuidv4 } = require("uuid");
// ... (import service lainnya tetap sama)
const { validateVoucher } = require("./voucher_service");
const { calculateTax, computeTotalFromItems } = require("./payment_service");
const { calculateSubtotal } = require("./item_service");
const { processMembershipPurchase } = require("./membership_service");
const { processClassPurchase } = require("./class_service");
const { recordIncomesFromPOS } = require("./finance_record_service");
const { generateInstructorCommissions } = require("./commission_service");


async function createFullTransaction(payload) {
  const { customer_uuid, payment_method, paid, total, voucher: voucherPayload, items } = payload;

  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Transaction items are required");
  }

  // --- FASE 1: PERSIAPAN & VALIDASI (SEBELUM TRANSAKSI DB) ---

  // 1a. Kumpulkan semua ID yang dibutuhkan dari payload
  const productUUIDs = items.filter(i => (i.item_type || i.type) === "product").map(i => i.item_uuid || i.uuid);
  const membershipUUIDs = items.filter(i => (i.item_type || i.type) === "membership").map(i => i.item_uuid || i.uuid);
  const classIDs = items.filter(i => (i.item_type || i.type) === "class" && i.id).map(i => String(i.id));
  const instructorUUIDs = items.filter(i => (i.item_type || i.type) === 'membership' && i.instructor_uuid).map(i => i.instructor_uuid);
  
  // === FIX BUG 1: Kumpulkan class_template_id untuk divalidasi ===
  const classTemplateIDs = items
    .filter(i => (i.item_type || i.type) === "class" && i.class_template_id)
    .map(i => i.class_template_id);

  // 1b. Ambil semua data master dalam satu panggilan Promise.all
  const [
    customerData, products, membershipsList, 
    classPackages, instructors, classTemplates // <-- Ambil juga data class template
  ] = await Promise.all([
    customer.findByPk(customer_uuid, { include: ["member"] }),
    product.findAll({ where: { uuid: productUUIDs } }),
    membership_type.findAll({ where: { uuid: membershipUUIDs } }),
    class_package.findAll({ where: { id: classIDs.map(id => parseInt(id)) } }),
    instructor.findAll({ where: { uuid: instructorUUIDs } }),
    class_template.findAll({ // <-- Tambahkan query untuk class template
      where: { id: classTemplateIDs },
      include: [{ model: instructor, as: "instructor" }] // Sertakan instruktur
    })
  ]);
  
  // 1c. Lakukan semua validasi data master
  if (!customerData) throw new Error("Customer not found");
  if (products.length !== [...new Set(productUUIDs)].length) throw new Error("Satu atau lebih produk tidak ditemukan.");
  if (membershipsList.length !== [...new Set(membershipUUIDs)].length) throw new Error("Satu atau lebih paket membership tidak ditemukan.");
  if (classPackages.length !== [...new Set(classIDs)].length) throw new Error("Satu atau lebih paket kelas tidak ditemukan.");
  
  // === FIX BUG 1: Validasi class_template_id di awal ===
  if (classTemplates.length !== [...new Set(classTemplateIDs)].length) {
    throw new Error("Satu atau lebih Class Template ID tidak valid atau tidak ditemukan.");
  }
  
  // Buat "peta" untuk akses data yang cepat
  const productMap = new Map(products.map(p => [p.uuid, p]));
  const membershipMap = new Map(membershipsList.map(m => [m.uuid, m]));
  const classMap = new Map(classPackages.map(p => [String(p.id), p]));
  const instructorMap = new Map(instructors.map(i => [i.uuid, i]));
  const templateMap = new Map(classTemplates.map(t => [t.id, t])); // <-- Buat map untuk template

  // ... (Sisa FASE 1 untuk validasi finansial tetap sama) ...
  const memberData = customerData.member || null;
  const isGuest = !memberData;
  const subtotal = computeTotalFromItems(items);
  let discount = 0, voucherData = null;

  if (voucherPayload?.code) {
    const result = await validateVoucher(voucherPayload.code, subtotal, isGuest);
    voucherData = result.voucherData;
    discount = (voucherData.type === "percent") ? Math.round((voucherData.value / 100) * subtotal) : voucherData.value;
  }
  
  const tax = await calculateTax(subtotal, discount);
  const computedTotal = Math.round(subtotal - discount + tax);

  if (computedTotal !== total) throw new Error(`Total mismatch: frontend sent ${total}, actual is ${computedTotal}`);
  if (paid < computedTotal) throw new Error(`Paid amount is less than final total ${computedTotal}`);

  // --- FASE 2: EKSEKUSI PENULISAN ---
  const t = await sequelize.transaction();
  try {
    const trx = await transaction.create({
      // ... (data transaksi utama tetap sama)
      uuid: uuidv4(), customer_uuid, member_uuid: memberData?.uuid || null,
      voucher_code: voucherPayload?.code || null, payment_method, paid_amount: paid,
      change_amount: paid - computedTotal, total, discount, tax_amount: tax,
      final_total: computedTotal, status: 'completed'
    }, { transaction: t });

    // Panggil sub-fungsi dengan membawa `templateMap` yang baru
    const transactionItems = await processAndCreateItems(items, trx, customerData, memberData, t, { productMap, membershipMap, classMap, instructorMap, templateMap });
    
    await recordIncomesFromPOS(transactionItems, trx, customerData, { transaction: t });
    await generateInstructorCommissions(trx, transactionItems, { transaction: t });
    
    await t.commit();
    return { trx, transactionItems, voucherData };

  } catch (error) {
    await t.rollback();
    throw error;
  }
}

/**
 * Sub-fungsi untuk memproses semua item dalam transaksi.
 */
async function processAndCreateItems(items, trx, customerData, memberData, t, maps) {
  const { productMap, membershipMap, classMap, instructorMap, templateMap } = maps;
  const transactionItems = [];
  let membershipStart = new Date();

  for (const item of items) {
    const item_type = item.item_type || item.type;
    const quantity = item.quantity || item.qty || 1;
    let name = item.name, price = item.price, item_uuid = item.item_uuid || item.uuid || (item_type === 'class' ? item.id : null);
    
    item.instructor_uuid = item.instructor_uuid || null; // Inisialisasi
    item.instructor_name = null;

    if (item_type === "membership") {
      const pkg = membershipMap.get(item_uuid);
      name = pkg.packet; price = pkg.price;
      if (item.instructor_uuid) {
        const inst = instructorMap.get(item.instructor_uuid);
        if (inst) {
          item.instructor_name = inst.name;
          name = `${pkg.packet} - ${inst.name}`;
        }
      }
      if (memberData) {
        const result = await processMembershipPurchase({ memberData, pkg, trx: t, transaction_uuid: trx.uuid, startDateOverride: membershipStart });
        membershipStart = new Date(result.end_date.getTime() + 86400000);
      }
    } else if (item_type === "class") {
      const pkg = classMap.get(String(item.id));
      name = pkg.name; price = pkg.price;

      // === FIX BUG 2: Ambil data instruktur dari templateMap ===
      if (item.class_template_id) {
        const template = templateMap.get(item.class_template_id);
        // Validasi tambahan jika diperlukan, meskipun sudah divalidasi di awal
        if (template) {
          // Baris ini sangat penting untuk memperbaiki bug komisi
          item.instructor_uuid = template.instructor_uuid;
          item.instructor_name = template.instructor?.name;
          name = `${template.name} - ${template.instructor?.name || 'No Instructor'}`;
        }
      }
      await processClassPurchase({ buyer_uuid: memberData?.uuid || customerData.uuid, pkg, trx: t, transaction_uuid: trx.uuid });
    } else { // Product
        const p = productMap.get(item_uuid);
        name = p.name; price = p.price;
    }

    transactionItems.push({
      transaction_uuid: trx.uuid, item_type, item_uuid, name, price, quantity,
      subtotal: calculateSubtotal({ ...item, price, quantity }),
      custom_meta: item.customizations || null, note: item.note || null,
      order_type: item_type === 'product' ? item.order_type : null,
      table_name: item_type === 'product' ? item.table_name : null,
      instructor_uuid: item.instructor_uuid,
      instructor_name: item.instructor_name,
    });
  }

  await transaction_item.bulkCreate(transactionItems, { transaction: t });
  return transactionItems;
}

module.exports = { createFullTransaction };