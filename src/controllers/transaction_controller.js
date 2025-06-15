const {
  transaction,
  transaction_item,
  member,
  product,
  membership_type,
  voucher,
  memberships,
  customer,
  payments,
} = require("../models");
const { Op } = require("sequelize");
const { v4: uuidv4 } = require("uuid");
const { validateVoucher } = require("../services/voucher_service");
const {
  calculateTax,
  validateFrontendTotal,
} = require("../services/payment_service");

const { calculateSubtotal } = require("../services/item_service");
const { processMembershipPurchase } = require("../services/membership_service");

module.exports = {
  create: async (req, res) => {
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

      const { isValid, computedTotal, errorMessage } = validateFrontendTotal(
        items,
        total
      );

      if (!isValid) {
        return res.status(400).json({
          success: false,
          message: errorMessage,
          computed_total: computedTotal,
        });
      }

      // === Hitung pajak
      const tax = await calculateTax(total, discount);
      const final_total = total - discount + tax;
      const change = paid - final_total;

      if (change < 0) {
        return res.status(400).json({
          success: false,
          message: "Paid amount is less than final total",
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

      const productMap = new Map(products.map((p) => [p.uuid, p]));
      const membershipMap = new Map(membershipsList.map((m) => [m.uuid, m]));

      let activeMembership = null;
      if (memberData) {
        activeMembership = await memberships.findOne({
          where: {
            member_uuid: memberData.uuid,
            end_date: { [Op.gte]: new Date() },
          },
          order: [["end_date", "DESC"]],
          transaction: t,
        });
      }

      const transactionItems = [];

      for (const item of items) {
        const item_uuid = item.item_uuid || item.uuid || null;
        const item_type = item.item_type || item.type || null;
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

        if (item_type === "membership" && membershipMap.has(item_uuid)) {
          const pkg = membershipMap.get(item_uuid);
          name = pkg.packet;
          price = pkg.price;

          if (memberData) {
            console.log(
              `[DEBUG] Insert membership: ${pkg.packet} for member ${memberData.uuid}`
            );

            await processMembershipPurchase({
              memberData,
              pkg,
              trx: t,
              transaction_uuid: trx.uuid,
              activeMembership,
            });

            activeMembership = await memberships.findOne({
              where: {
                member_uuid: memberData.uuid,
                end_date: { [Op.gte]: new Date() },
              },
              order: [["end_date", "DESC"]],
              transaction: t,
            });
          }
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
        });
      }

      await transaction_item.bulkCreate(transactionItems, { transaction: t });

      await t.commit();

      if (voucherData) {
        try {
          await voucherData.increment("used_count");
        } catch (e) {
          console.warn("Failed to increment voucher usage:", e.message);
          // jangan throw, cukup log
        }
      }

      return res.status(201).json({
        success: true,
        message: "Transaction completed",
        data: {
          ...trx.toJSON(),
          tax_amount: tax,
        },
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
            attributes: ["item_type", "name", "quantity", "price", "subtotal"],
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
        distinct: true, // ✅ tambahkan ini
      });

      return res.json({
        success: true,
        message: "Transaction list fetched",
        data: {
          total: count,
          page: page ? page : 1,
          total_pages: limit ? Math.ceil(count / limit) : 1,
          items: rows,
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
            ],
          },
        ],
      });

      if (!data) {
        return res
          .status(404)
          .json({ success: false, message: "Transaction not found" });
      }

      // Ambil semua UUID item dari transaksi
      const itemUUIDs = data.items.map((i) => i.item_uuid);

      // Ambil manual detail membership & product
      const [memberships, products] = await Promise.all([
        membership_type.findAll({ where: { uuid: itemUUIDs } }),
        product.findAll({ where: { uuid: itemUUIDs } }),
      ]);

      // Mapping
      const membershipMap = new Map(memberships.map((m) => [m.uuid, m]));
      const productMap = new Map(products.map((p) => [p.uuid, p]));

      // Tambahkan field manual ke setiap item
      data.items = data.items.map((item) => {
        const base = item.toJSON();

        if (base.item_type === "membership") {
          const found = membershipMap.get(base.item_uuid);
          base.duration = found?.duration || null;
        }

        if (base.item_type === "product") {
          const found = productMap.get(base.item_uuid);
          base.category = found?.category || null;
        }

        return base;
      });

      return res.json({
        success: true,
        message: "Transaction detail fetched",
        data: {
          ...data.toJSON(),
          items: data.items, // ← sudah hasil map
        },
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
