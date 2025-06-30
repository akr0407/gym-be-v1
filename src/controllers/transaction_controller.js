const {
  transaction,
  transaction_item,
  member,
  product,
  membership_type,
  customer,
  instructor,
  class_package,
  class_template,
} = require("../models");
const { Op } = require("sequelize");
const { v4: uuidv4 } = require("uuid");
const { validateVoucher } = require("../services/voucher_service");
const {
  calculateTax,
  computeTotalFromItems,
} = require("../services/payment_service");

const { calculateSubtotal } = require("../services/item_service");
const { processMembershipPurchase } = require("../services/membership_service");
const { processClassPurchase } = require("../services/class_service");
const { recordIncomesFromPOS } = require("../services/finance_record_service");
const {
  generateInstructorCommissions,
} = require("../services/commission_service");

module.exports = {
  create: async (req, res) => {
    console.time("TRANSACTION_CREATE");
    const t = await transaction.sequelize.transaction();
    try {
      const {
        customer_uuid,
        payment_method,
        paid,
        total,
        voucher: voucherPayload,
        items,
      } = req.body;

      if (!Array.isArray(items) || items.length === 0) {
        return res
          .status(400)
          .json({ success: false, message: "Transaction items are required" });
      }

      const customerData = await customer.findByPk(customer_uuid, {
        include: ["member"],
      });
      if (!customerData) {
        return res
          .status(404)
          .json({ success: false, message: "Customer not found" });
      }

      const memberData = customerData.member || null;
      const isGuest = !memberData;
      const buyingMembership = items.some((i) => i.type === "membership");

      if (isGuest && buyingMembership) {
        return res.status(400).json({
          success: false,
          message: "Hanya member yang bisa membeli paket membership",
        });
      }

      // === Validasi voucher
      let discount = 0;
      let voucherData = null;

      if (voucherPayload?.code) {
        const result = await validateVoucher(
          voucherPayload.code,
          total,
          isGuest,
          t
        );
        discount = result.discount;
        voucherData = result.voucherData;
      }

      // === Hitung ulang total dari item + diskon + pajak
      const subtotal = computeTotalFromItems(items);

      if (voucherData) {
        discount =
          voucherData.type === "percent"
            ? (voucherData.value / 100) * subtotal
            : voucherData.value;
      }

      const tax = await calculateTax(subtotal, discount);
      const computedTotal = Math.round(subtotal - discount + tax);

      // === Validasi total frontend vs backend
      if (computedTotal !== total) {
        return res.status(400).json({
          success: false,
          message: `Total mismatch: frontend sent ${total}, actual is ${computedTotal}`,
          computed_total: computedTotal,
        });
      }

      // === Hitung pajak
      const final_total = total;
      const change = paid - final_total;

      if (change < 0) {
        return res.status(400).json({
          success: false,
          message: "Paid amount is less than final total " + final_total,
        });
      }

      // === Simpan transaksi utama
      const trx = await transaction.create(
        {
          uuid: uuidv4(),
          customer_uuid,
          member_uuid: memberData?.uuid || null,
          voucher_code: voucherPayload?.code || null,
          payment_method,
          paid_amount: paid,
          change_amount: change,
          total,
          discount,
          tax_amount: tax,
          final_total,
        },
        { transaction: t }
      );

      // === Siapkan data item
      const productUUIDs = items
        .filter((i) => (i.type || i.item_type) === "product")
        .map((i) => i.item_uuid || i.uuid);

      const membershipUUIDs = items
        .filter((i) => (i.type || i.item_type) === "membership")
        .map((i) => i.item_uuid || i.uuid);

      const [products, membershipsList] = await Promise.all([
        product.findAll({ where: { uuid: productUUIDs } }),
        membership_type.findAll({ where: { uuid: membershipUUIDs } }),
      ]);

      const classIDs = items
        .filter((i) => {
          const type = (i.type || i.item_type || "").toLowerCase();
          return type === "class" && i.id !== undefined;
        })
        .map((i) => String(i.id))
        .filter((id) => !isNaN(parseInt(id)));

      const classPackages = await class_package.findAll({
        where: { id: classIDs.map((id) => parseInt(id)) }, // tetap query pakai int
      });

      // === Validasi jumlah item harus cocok dengan hasil DB
      const uniqueProductUUIDs = [...new Set(productUUIDs)];
      const uniqueMembershipUUIDs = [...new Set(membershipUUIDs)];
      const uniqueClassIDs = [...new Set(classIDs.map((id) => parseInt(id)))];

      if (products.length !== uniqueProductUUIDs.length) {
        return res.status(400).json({
          success: false,
          message: "Produk tidak valid atau tidak ditemukan",
        });
      }

      if (membershipsList.length !== uniqueMembershipUUIDs.length) {
        return res.status(400).json({
          success: false,
          message: "Paket membership tidak valid atau tidak ditemukan",
        });
      }

      if (classPackages.length !== uniqueClassIDs.length) {
        return res.status(400).json({
          success: false,
          message: "Paket kelas tidak valid atau tidak ditemukan",
        });
      }

      const classMap = new Map(classPackages.map((p) => [String(p.id), p])); // map pakai string
      const productMap = new Map(products.map((p) => [p.uuid, p]));
      const membershipMap = new Map(membershipsList.map((m) => [m.uuid, m]));

      const transactionItems = [];

      for (const item of items) {
        console.log("[ITEM LOOP]", { type: item.type, id: item.id });

        const item_type = item.item_type || item.type || null;
        const allowedTypes = ["product", "membership", "class"];
        if (!allowedTypes.includes(item_type)) {
          await t.rollback();
          return res.status(400).json({
            success: false,
            message:
              "Invalid item type: must be 'product', 'membership', or 'class'",
            data: item,
          });
        }

        let item_uuid = null;

        if (item_type === "class") {
          item_uuid = item.id;
        } else {
          item_uuid = item.item_uuid || item.uuid || null;
        }

        const quantity = item.quantity || item.qty || 1;

        if (!item_uuid || !item_type) {
          await t.rollback();
          return res.status(400).json({
            success: false,
            message: `Invalid item: missing UUID or type`,
            data: item,
          });
        }

        let name = item.name;
        let price = item.price;

        if (item_type === "product" && productMap.has(item_uuid)) {
          const p = productMap.get(item_uuid);
          name = p.name;
          price = p.price;
        }

        let membershipStart = new Date(); // tracking start membership

        if (item_type === "membership" && membershipMap.has(item_uuid)) {
          const pkg = membershipMap.get(item_uuid);
          name = pkg.packet;
          price = pkg.price;

          item.membership_type_id = pkg.uuid;
          item.membership_type_name = pkg.packet;

          if (item.instructor_uuid) {
            const inst = await instructor.findOne({
              where: { uuid: item.instructor_uuid },
            });
            if (inst) {
              item.instructor_name = inst.name;
              name = `${pkg.packet} - ${inst.name}`;
            }
          }

          if (memberData) {
            const result = await processMembershipPurchase({
              memberData,
              pkg,
              trx: t,
              transaction_uuid: trx.uuid,
              startDateOverride: membershipStart,
            });

            membershipStart = new Date(result.end_date.getTime() + 86400000);
          }
        }

        if (item_type === "class") {
          const classId = String(item.id);
          if (!classMap.has(classId)) {
            await t.rollback();
            return res.status(400).json({
              success: false,
              message: `Paket kelas dengan ID ${classId} tidak ditemukan`,
            });
          }

          const pkg = classMap.get(classId);
          name = pkg.name;
          price = pkg.price;

          if (item.class_template_id) {
            const template = await class_template.findByPk(
              item.class_template_id,
              {
                include: [{ model: instructor, as: "instructor" }],
              }
            );

            if (template) {
              item.class_template_name = template.name;
              item.instructor_uuid = template.instructor_uuid;
              item.instructor_name = template.instructor?.name;
              name = `${template.name} - ${template.instructor?.name}`;
            }
          }

          await processClassPurchase({
            buyer_uuid: memberData?.uuid || customerData.uuid,
            pkg,
            trx: t,
            transaction_uuid: trx.uuid,
          });
        }

        const subtotal = calculateSubtotal({ ...item, price, quantity });

        transactionItems.push({
          transaction_uuid: trx.uuid,
          item_type,
          item_uuid,
          name,
          price,
          quantity,
          subtotal,
          custom_meta: item.customizations || null,
          note: item.note || null,
          class_package_id: item.id || null,
          class_template_id: item.class_template_id || null,
          class_template_name: item.class_template_name || null,
          membership_type_id: item.membership_type_id || null,
          membership_type_name: item.membership_type_name || null,
          instructor_uuid: item.instructor_uuid || null,
          instructor_name: item.instructor_name || null,
          order_type: item_type === "product" ? item.order_type : null,
          table_name: item_type === "product" ? item.table_name : null,
        });
      }

      console.log("[DEBUG] Inserting transaction items...");
      await transaction_item.bulkCreate(transactionItems, { transaction: t });

      await recordIncomesFromPOS(transactionItems, trx, customerData, {
        transaction: t,
      });

      await generateInstructorCommissions(trx, transactionItems, {
        transaction: t,
      });
      console.log("[DEBUG] Transaction items inserted");

      await t.commit();
      console.timeEnd("TRANSACTION_CREATE");
      if (voucherData) {
        try {
          await voucherData.increment("used_count");
        } catch (e) {
          console.warn("Failed to increment voucher usage:", e.message);
          // jangan throw, cukup log
        }
      }

      // --- TAMBAHKAN LOGIKA INI ---
      const productItemWithOrderInfo = transactionItems.find(
        (item) => item.item_type === "product" && item.order_type
      );

      const responseData = {
        ...trx.toJSON(),
        tax_amount: tax,
        order_type: productItemWithOrderInfo
          ? productItemWithOrderInfo.order_type
          : null,
        table_name: productItemWithOrderInfo
          ? productItemWithOrderInfo.table_name
          : null,
      };

      return res.status(201).json({
        success: true,
        message: "Transaction completed",
        data: responseData,
      });
    } catch (err) {
      try {
        if (t && !t.finished) {
          await t.rollback();
        }
      } catch (rollbackErr) {
        console.error("Rollback error:", rollbackErr.message);
      }

      return res.status(500).json({
        success: false,
        message: "Transaction failed",
        error: err.message,
      });
    }
  },

  // === INDEX ===
  index: async (req, res) => {
    try {
      let { page, limit, payment_method } = req.query;

      const where = {};
      if (payment_method) where.payment_method = payment_method;

      // 1. Ambil data transaksi beserta item-itemnya
      // Pastikan `order_type` dan `table_name` diambil untuk diproses.
      let options = {
        where,
        include: [
          {
            model: customer,
            as: "customer",
            attributes: ["uuid", "name", "email", "phone"],
          },
          { model: member, as: "member" },
          {
            model: transaction_item,
            as: "items",
            attributes: [
              "item_type",
              "name",
              "quantity",
              "price",
              "subtotal",
              "order_type",
              "table_name",
            ],
          },
        ],
        order: [["created_at", "DESC"]],
      };

      if (page && limit) {
        page = parseInt(page);
        limit = parseInt(limit);
        options.limit = limit;
        options.offset = (page - 1) * limit;
      }

      const { count, rows } = await transaction.findAndCountAll({
        ...options,
        distinct: true,
      });

      // 2. Proses setiap transaksi untuk memformat ulang respons
      const transactionsWithOrderInfo = rows.map((trx) => {
        const originalData = trx.toJSON();

        // Cari item produk untuk mendapatkan info order
        const productItem = originalData.items.find(
          (item) => item.item_type === "product" && item.order_type
        );

        // Bersihkan item dari field yang tidak perlu
        const cleanedItems = originalData.items.map((item) => {
          const { order_type, table_name, ...restOfItem } = item;
          return restOfItem;
        });

        // Pisahkan field untuk diatur ulang urutannya
        const {
          notes,
          created_at,
          updated_at,
          deleted_at,
          customer,
          member,
          ...initialData
        } = originalData;

        // Susun ulang objek transaksi akhir
        const finalTransactionObject = {
          ...initialData,
          order_type: productItem ? productItem.order_type : null,
          table_name: productItem ? productItem.table_name : null,
          notes,
          created_at,
          updated_at,
          deleted_at,
          customer,
          member,
          items: cleanedItems, // Gunakan item yang sudah dibersihkan
        };

        return finalTransactionObject;
      });

      // 3. Kirim respons akhir
      return res.json({
        success: true,
        message: "Transaction list fetched",
        data: {
          total: count,
          page: page ? page : 1,
          total_pages: limit ? Math.ceil(count / limit) : 1,
          items: transactionsWithOrderInfo,
        },
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch transactions",
        error: err.message,
      });
    }
  },

  // GET /transactions/:uuid
  show: async (req, res) => {
    try {
      const { uuid } = req.params;

      // 1. Ambil data transaksi utama beserta semua item-nya dari database
      // Pastikan semua atribut yang dibutuhkan, termasuk `order_type` dan `table_name`, diambil.
      const data = await transaction.findOne({
        where: { uuid },
        include: [
          {
            model: customer,
            as: "customer",
            attributes: ["uuid", "name", "email"],
          },
          { model: member, as: "member", attributes: ["uuid", "name"] },
          {
            model: transaction_item,
            as: "items",
            attributes: [
              "item_type",
              "item_uuid",
              "name",
              "price",
              "quantity",
              "subtotal",
              "custom_meta",
              "note",
              "order_type",
              "table_name",
            ],
          },
        ],
      });

      if (!data) {
        return res
          .status(404)
          .json({ success: false, message: "Transaction not found" });
      }

      // 2. Ambil detail tambahan (master data) untuk setiap tipe item secara efisien
      const itemUUIDs = data.items.map((i) => i.item_uuid);
      const classPackageIDs = data.items
        .filter((i) => i.item_type === "class")
        .map((i) => i.item_uuid);

      const [memberships, products, classPackages] = await Promise.all([
        membership_type.findAll({ where: { uuid: itemUUIDs } }),
        product.findAll({ where: { uuid: itemUUIDs } }),
        class_package.findAll({ where: { id: classPackageIDs } }),
      ]);

      const membershipMap = new Map(memberships.map((m) => [m.uuid, m]));
      const productMap = new Map(products.map((p) => [p.uuid, p]));
      const classPackageMap = new Map(
        classPackages.map((c) => [String(c.id), c])
      );
      const responseData = data.toJSON();
      const productItem = responseData.items.find(
        (item) => item.item_type === "product" && item.order_type
      );

      responseData.order_type = productItem ? productItem.order_type : null;
      responseData.table_name = productItem ? productItem.table_name : null;

      const transactionDate = responseData.created_at;

      responseData.items = responseData.items.map((item) => {
        // Pisahkan `order_type` dan `table_name` dari sisa properti item
        const { order_type, table_name, ...restOfItem } = item;
        const finalItem = { ...restOfItem };

        // Tambahkan detail spesifik berdasarkan tipe item
        if (finalItem.item_type === "membership") {
          const found = membershipMap.get(finalItem.item_uuid);
          finalItem.duration = found?.duration || null;
        }

        if (finalItem.item_type === "product") {
          const found = productMap.get(finalItem.item_uuid);
          finalItem.category = found?.category || null;
        }

        if (finalItem.item_type === "class") {
          const found = classPackageMap.get(finalItem.item_uuid);
          finalItem.valid_days = found?.valid_days || null;
          finalItem.total_sessions = found?.total_sessions || null;

          if (found?.valid_days) {
            const startDate = new Date(transactionDate);
            const endDate = new Date(
              startDate.getTime() + found.valid_days * 86400000
            );
            finalItem.start_date = startDate.toISOString().split("T")[0];
            finalItem.end_date = endDate.toISOString().split("T")[0];
          } else {
            finalItem.start_date = null;
            finalItem.end_date = null;
          }
        }
        return finalItem; // Kembalikan objek item yang sudah bersih dan lengkap
      });

      // 5. Kirim respons akhir yang sudah diformat
      return res.json({
        success: true,
        message: "Transaction detail fetched",
        data: responseData,
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch transaction detail",
        error: err.message,
      });
    }
  },
};
