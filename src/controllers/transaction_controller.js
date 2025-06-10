const {
  transaction,
  transaction_item,
  member,
  product,
  membership_type,
  voucher,
  memberships,
  customer,
} = require("../models");
const { Op } = require("sequelize");
const { v4: uuidv4 } = require("uuid");

module.exports = {
  // === OLD CREATE TRANSACTION ===
  // create: async (req, res) => {
  //   const t = await transaction.sequelize.transaction();
  //   try {
  //     const {
  //       customer_uuid,
  //       voucher_code,
  //       payment_method,
  //       paid_amount,
  //       total,
  //       items
  //     } = req.body;

  //     if (!items || !Array.isArray(items) || items.length === 0) {
  //       return res.status(400).json({ success: false, message: 'Transaction items are required' });
  //     }

  //     const customerData = await customer.findByPk(customer_uuid, { include: ['member'] });
  //     if (!customerData) {
  //       return res.status(404).json({ success: false, message: 'Customer not found' });
  //     }

  //     const memberData = customerData.member || null;

  //     // === CEK: Guest tidak boleh beli membership
  //     const isGuest = !memberData;
  //     const buyingMembership = items.some(i => i.item_type === 'membership');

  //     if (isGuest && buyingMembership) {
  //       return res.status(400).json({
  //         success: false,
  //         message: 'Hanya member yang bisa membeli paket membership'
  //       });
  //     }

  //     // === VALIDASI VOUCHER ===
  //     let discount = 0;
  //     if (voucher_code) {
  //       const now = new Date();
  //       const voucherData = await voucher.findOne({
  //         where: {
  //           code: voucher_code,
  //           status: 'active',
  //           valid_from: { [Op.lte]: now },
  //           valid_until: { [Op.gte]: now }
  //         }
  //       });

  //       if (!voucherData) {
  //         return res.status(400).json({ success: false, message: 'Invalid or expired voucher' });
  //       }

  //       if (voucherData.max_uses && voucherData.used_count >= voucherData.max_uses) {
  //         return res.status(400).json({ success: false, message: 'Voucher usage limit reached' });
  //       }

  //       const is_guest = memberData === null;

  //       if (
  //         (voucherData.target === 'member' && is_guest) ||
  //         (voucherData.target === 'guest' && !is_guest)
  //       ) {
  //         return res.status(400).json({
  //           success: false,
  //           message: `Voucher hanya berlaku untuk ${voucherData.target}`
  //         });
  //       }

  //       if (voucherData.min_transaction && total < voucherData.min_transaction) {
  //         return res.status(400).json({
  //           success: false,
  //           message: `Minimum transaction Rp${voucherData.min_transaction} required`
  //         });
  //       }

  //       discount = voucherData.type === 'percent'
  //         ? Math.floor((voucherData.value / 100) * total)
  //         : voucherData.value;

  //       await voucherData.increment('used_count', { transaction: t });
  //     }

  //     // Final & kembalian
  //     const final_total = total - discount;
  //     const change_amount = payment_method === 'cash' && paid_amount
  //       ? paid_amount - final_total
  //       : 0;

  //     if (change_amount < 0) {
  //       return res.status(400).json({ success: false, message: 'Paid amount is less than final total' });
  //     }

  //     // === SIMPAN TRANSAKSI
  //     const trx = await transaction.create({
  //       uuid: uuidv4(),
  //       customer_uuid,
  //       member_uuid: memberData?.uuid || null,
  //       voucher_code,
  //       payment_method,
  //       paid_amount: paid_amount || 0,
  //       change_amount,
  //       total,
  //       discount,
  //       final_total
  //     }, { transaction: t });

  //     // === TRANSAKSI ITEM
  //     for (const i of items) {
  //       let name = '', price = 0;

  //       if (i.item_type === 'product') {
  //         const prod = await product.findByPk(i.item_uuid);
  //         if (!prod) throw new Error('Product not found');
  //         name = prod.name;
  //         price = prod.price;
  //       } else if (i.item_type === 'membership') {
  //         const pkg = await membership_type.findByPk(i.item_uuid);
  //         if (!pkg) throw new Error('Membership type not found');
  //         name = pkg.packet;
  //         price = pkg.price;

  //         // Tambahkan Membership
  //         if (memberData) {
  //           const today = new Date();
  //           const existing = await memberships.findOne({
  //             where: {
  //               member_uuid: memberData.uuid,
  //               end_date: { [Op.gte]: today }
  //             },
  //             order: [['end_date', 'DESC']]
  //           });

  //           let start_date = today;
  //           if (existing) {
  //             const end = new Date(existing.end_date);
  //             start_date = new Date(end.setDate(end.getDate() + 1));
  //           }

  //           const end_date = new Date(start_date);
  //           end_date.setDate(end_date.getDate() + pkg.duration - 1);

  //           await memberships.create({
  //             uuid: uuidv4(),
  //             member_uuid: memberData.uuid,
  //             membership_type_uuid: pkg.uuid,
  //             transaction_uuid: trx.uuid,
  //             start_date,
  //             end_date,
  //             status: 'active'
  //           }, { transaction: t });
  //         }
  //       } else {
  //         throw new Error('Invalid item_type');
  //       }

  //       // === HITUNG SUBTOTAL + CUSTOM
  //       let subtotal = price * i.quantity;
  //       if (i.customizations && Array.isArray(i.customizations)) {
  //         for (const label of i.customizations) {
  //           const match = label.match(/\+\d+/);
  //           if (match) {
  //             subtotal += parseInt(match[0].replace('+', ''));
  //           }
  //         }
  //       }

  //       await transaction_item.create({
  //         transaction_uuid: trx.uuid,
  //         item_type: i.item_type,
  //         item_uuid: i.item_uuid,
  //         name,
  //         price,
  //         quantity: i.quantity,
  //         subtotal,
  //         custom_meta: i.customizations || null,
  //         note: i.note || null
  //       }, { transaction: t });
  //     }

  //     await t.commit();
  //     return res.status(201).json({ success: true, message: 'Transaction completed', data: trx });
  //   } catch (err) {
  //     await t.rollback();
  //     return res.status(500).json({ success: false, message: 'Transaction failed', error: err.message });
  //   }
  // },

  // === CREATE TRANSACTION ===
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

      if (!items || !Array.isArray(items) || items.length === 0) {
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

      // === VALIDASI VOUCHER ===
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

        const is_guest = !memberData;
        if (
          (voucherData.target === "member" && is_guest) ||
          (voucherData.target === "guest" && !is_guest)
        ) {
          return res
            .status(400)
            .json({
              success: false,
              message: `Voucher hanya berlaku untuk ${voucherData.target}`,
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

        if (!["percent", "fixed"].includes(voucherData.type)) {
          return res
            .status(400)
            .json({ success: false, message: "Tipe voucher tidak valid" });
        }

        discount =
          voucherData.type === "percent"
            ? Math.floor((voucherData.value / 100) * total)
            : voucherData.value;

        await voucherData.increment("used_count", { transaction: t });
      }

      // === PAJAK
      const taxPercent = 15;
      const tax = Math.floor((taxPercent / 100) * (total - discount));
      const final_total = total - discount + tax;
      const change = paid - final_total;

      if (change < 0) {
        return res
          .status(400)
          .json({ success: false, message: "Paid amount is less than total" });
      }

      // === SIMPAN TRANSAKSI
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
          final_total,
        },
        { transaction: t }
      );

      // === SIMPAN ITEMS
      for (const i of items) {
        const item_uuid = i.item_uuid || i.uuid || i.id;
        const quantity = i.quantity || i.qty || 1;
        const item_type = i.item_type || i.type;
        let name = i.name || "";
        let price = i.price || 0;

        if (item_type === "product") {
          const prod = await product.findByPk(item_uuid);
          if (prod) {
            name = prod.name;
            price = prod.price;
          }
        } else if (item_type === "membership") {
          const pkg = await membership_type.findByPk(item_uuid);
          if (pkg) {
            name = pkg.packet || name;
            price = pkg.price || price;

            if (memberData) {
              const today = new Date();
              const existing = await memberships.findOne({
                where: {
                  member_uuid: memberData.uuid,
                  end_date: { [Op.gte]: today },
                },
                order: [["end_date", "DESC"]],
              });

              let start_date = today;
              if (existing) {
                const end = new Date(existing.end_date);
                start_date = new Date(end.setDate(end.getDate() + 1));
              }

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

              // Update member status jadi 'active'
              await member.update(
                { status: "active" },
                { where: { uuid: memberData.uuid }, transaction: t }
              );
            }
          }
        }

        let subtotal = price * quantity;
        if (i.customizations && Array.isArray(i.customizations)) {
          for (const label of i.customizations) {
            const match = label.match(/\+\d+/);
            if (match) subtotal += parseInt(match[0].replace("+", ""));
          }
        }

        await transaction_item.create(
          {
            transaction_uuid: trx.uuid,
            item_type,
            item_uuid,
            name,
            price,
            quantity,
            subtotal,
            custom_meta: i.customizations || null,
            note: i.note || null,
          },
          { transaction: t }
        );
      }

      await t.commit();
      return res.status(201).json({
        success: true,
        message: "Transaction completed",
        data: trx,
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
