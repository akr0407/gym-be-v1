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

      // === Ambil data customer & member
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

      // === Validasi Voucher
      let discount = 0;
      if (voucherPayload?.code) {
        const now = new Date();
        const voucherData = await voucher.findOne({
          where: {
            code: voucherPayload.code,
            status: "active",
            valid_from: { [Op.lte]: now },
            valid_until: { [Op.gte]: now },
          },
        });

        if (!voucherData) {
          return res
            .status(400)
            .json({ success: false, message: "Invalid or expired voucher" });
        }
        if (
          voucherData.max_uses &&
          voucherData.used_count >= voucherData.max_uses
        ) {
          return res
            .status(400)
            .json({ success: false, message: "Voucher usage limit reached" });
        }
        if (
          (voucherData.target === "member" && isGuest) ||
          (voucherData.target === "guest" && !isGuest)
        ) {
          return res.status(400).json({
            success: false,
            message: `Voucher hanya untuk ${voucherData.target}`,
          });
        }
        if (
          voucherData.min_transaction &&
          total < voucherData.min_transaction
        ) {
          return res.status(400).json({
            success: false,
            message: `Minimum transaction Rp${voucherData.min_transaction} required`,
          });
        }

        discount =
          voucherData.type === "percent"
            ? Math.floor((voucherData.value / 100) * total)
            : voucherData.value;

        await voucherData.increment("used_count", { transaction: t });
      }

      // === Hitung pajak
      const paymentSetting = await payments.findOne({
        order: [["updated_at", "DESC"]],
      });
      const taxPercent = paymentSetting?.is_tax_enable
        ? parseFloat(paymentSetting?.tax_service || 0)
        : 0;
      const tax = Math.floor((taxPercent / 100) * (total - discount));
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
        .filter((i) => i.type === "product")
        .map((i) => i.item_uuid);
      const membershipUUIDs = items
        .filter((i) => i.type === "membership")
        .map((i) => i.item_uuid);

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
        const item_type = item.type || null;
        const quantity = item.quantity || item.qty || 1;

        if (!item_uuid || !item_type) {
          await t.rollback();
          return res.status(400).json({
            success: false,
            message: `Invalid item: missing UUID or type`,
            data: item, // << Tambahkan ini untuk bantu debugging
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
            const today = new Date();
            const start_date = activeMembership
              ? new Date(activeMembership.end_date.getTime() + 86400000)
              : today;

            const end_date = new Date(start_date);
            end_date.setDate(end_date.getDate() + pkg.duration - 1);

            await memberships.create(
              {
                uuid: uuidv4(),
                member_uuid: memberData.uuid,
                membership_type_uuid: pkg.uuid,
                transaction_uuid: trx.uuid,
                start_date,
                end_date,
                status: "active",
              },
              { transaction: t }
            );

            await member.update(
              { status: "active" },
              {
                where: { uuid: memberData.uuid },
                transaction: t,
              }
            );

            activeMembership = { end_date };
          }
        }

        let subtotal = price * quantity;
        if (Array.isArray(item.customizations)) {
          for (const label of item.customizations) {
            const match = label.match(/\+\d+/);
            if (match) subtotal += parseInt(match[0].slice(1));
          }
        }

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
      return res.status(201).json({
        success: true,
        message: "Transaction completed",
        data: {
          ...trx.toJSON(),
          tax_amount: tax, 
        },
      
      });
    } catch (err) {
      await t.rollback();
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
      const { page = 1, limit = 10, payment_method, member_uuid } = req.query;
      const offset = (parseInt(page) - 1) * parseInt(limit);

      const where = {};
      if (payment_method) where.payment_method = payment_method;
      if (member_uuid) where.member_uuid = member_uuid;

      const { count, rows } = await transaction.findAndCountAll({
        where,
        include: [
          { model: member, as: "member" },
          {
            model: transaction_item,
            as: "items",
            attributes: ["item_type", "name", "quantity", "price", "subtotal"],
          },
        ],
        limit: parseInt(limit),
        offset,
        order: [["created_at", "DESC"]],
      });

      return res.json({
        success: true,
        message: "Transaction list fetched",
        data: {
          total: count,
          page: parseInt(page),
          total_pages: Math.ceil(count / limit),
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

      return res.json({
        success: true,
        message: "Transaction detail fetched",
        data,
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
