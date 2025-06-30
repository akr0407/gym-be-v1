const { sequelize, transaction, customer, transaction_item, member, membership_type, product, class_package } = require("../models"); // Import lebih sedikit
const TransactionService = require("../services/transaction_service");
const { processRefund } = require("../services/refund_service");

module.exports = {
  /**
   * CREATE: Versi lean, memanggil TransactionService.
   */
  create: async (req, res) => {
    try {
      // Panggil service untuk melakukan semua pekerjaan berat
      const { trx, transactionItems, voucherData } =
        await TransactionService.createFullTransaction(req.body);

      // Aksi pasca-transaksi (tidak butuh rollback jika gagal)
      if (voucherData) {
        await voucherData
          .increment("used_count")
          .catch((e) =>
            console.warn("Failed to increment voucher usage:", e.message)
          );
      }

      // Format respons (logika ini tetap di controller)
      const productItemWithOrderInfo = transactionItems.find(
        (item) => item.item_type === "product" && item.order_type
      );

      const originalData = trx.toJSON();
      const {
        status,
        notes,
        created_at,
        updated_at,
        deleted_at,
        ...initialData
      } = originalData;

      const responseData = {
        ...initialData,
        order_type: productItemWithOrderInfo
          ? productItemWithOrderInfo.order_type
          : null,
        table_name: productItemWithOrderInfo
          ? productItemWithOrderInfo.table_name
          : null,
        notes,
        status,
        created_at,
        updated_at,
        deleted_at,
      };

      return res.status(201).json({
        success: true,
        message: "Transaction completed",
        data: responseData,
      });
    } catch (err) {
      console.error("[TRANSACTION_CREATE_ERROR]", err);
      return res.status(400).json({
        success: false,
        message: err.message || "Transaction failed",
      });
    }
  },

  /**
   * REFUND: Memproses pengembalian dana untuk sebuah transaksi.
   */
  refund: async (req, res) => {
    try {
      const { uuid } = req.params;
      const result = await processRefund(uuid);
      return res.json({ success: true, message: result.message });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: "Proses refund gagal.",
        error: error.message,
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
          status: initialData.status,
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
