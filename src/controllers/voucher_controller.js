const { voucher } = require("../models");
const { Op, Sequelize } = require("sequelize");
const { v4: uuidv4 } = require("uuid");

module.exports = {
  index: async (req, res) => {
    try {
      const { page = 1, limit = 10, search } = req.query;
      const offset = (parseInt(page) - 1) * parseInt(limit);

      const where = {};
      if (search) {
        where.code = { [Op.like]: `%${search}%` };
      }

      const { count, rows } = await voucher.findAndCountAll({
        where,
        order: [["created_at", "DESC"]],
        limit: parseInt(limit),
        offset,
      });

      return res.json({
        success: true,
        message: "Voucher list fetched",
        data: {
          total: count,
          page: parseInt(page),
          total_pages: Math.ceil(count / limit),
          items: rows.map(r => r.toJSON()),
        },
      });
    } catch (err) {
      return res
        .status(500)
        .json({
          success: false,
          message: "Failed to fetch vouchers",
          error: err.message,
        });
    }
  },

  show: async (req, res) => {
    try {
      const found = await voucher.findByPk(req.params.uuid);
      if (!found)
        return res
          .status(404)
          .json({ success: false, message: "Voucher not found" });

      return res.json({
        success: true,
        message: "Voucher detail",
        data: found.toJSON(),
      });
    } catch (err) {
      return res
        .status(500)
        .json({
          success: false,
          message: "Failed to get voucher",
          error: err.message,
        });
    }
  },

  create: async (req, res) => {
    try {
      const { code } = req.body;

      // Cek duplikat code
      const exists = await voucher.findOne({ where: { code } });
      if (exists) {
        return res.status(400).json({
          success: false,
          message: "Kode voucher sudah digunakan",
        });
      }

      const created = await voucher.create({ ...req.body, uuid: uuidv4() });

      return res.status(201).json({
        success: true,
        message: "Voucher created",
        data: created.toJSON(),
      });
    } catch (err) {
      console.error("Voucher create error:", err); // ⬅️ DEBUG
      return res.status(500).json({
        success: false,
        message: "Failed to create voucher",
        error: err.message,
      });
    }
  },

  update: async (req, res) => {
    try {
      const found = await voucher.findByPk(req.params.uuid);
      if (!found)
        return res
          .status(404)
          .json({ success: false, message: "Voucher not found" });

      await found.update(req.body);
      return res.json({
        success: true,
        message: "Voucher updated",
        data: found.toJSON(),
      });
    } catch (err) {
      return res
        .status(500)
        .json({
          success: false,
          message: "Failed to update voucher",
          error: err.message,
        });
    }
  },

  destroy: async (req, res) => {
    try {
      const found = await voucher.findByPk(req.params.uuid);
      if (!found)
        return res
          .status(404)
          .json({ success: false, message: "Voucher not found" });

      await found.destroy();
      return res.json({ success: true, message: "Voucher deleted" });
    } catch (err) {
      return res
        .status(500)
        .json({
          success: false,
          message: "Failed to delete voucher",
          error: err.message,
        });
    }
  },

  available: async (req, res) => {
    try {
      const now = new Date();
      const { is_guest } = req.query;

      const where = {
        status: "active",
        valid_from: { [Op.lte]: now },
        valid_until: { [Op.gte]: now },
        [Op.or]: [
          { max_uses: null },
          {
            max_uses: { [Op.gt]: 0 },
            used_count: { [Op.lt]: Sequelize.col("max_uses") },
          },
        ],
      };

      if (is_guest === "true") {
        where.target = { [Op.in]: ["guest", "all"] };
      } else if (is_guest === "false") {
        where.target = { [Op.in]: ["member", "all"] };
      }

      const list = await voucher.findAll({
        where,
        order: [["valid_until", "ASC"]],
      });

      return res.json({
        success: true,
        message: "Available vouchers",
        data: list.map(i => i.toJSON()),
      });
    } catch (err) {
      return res
        .status(500)
        .json({
          success: false,
          message: "Failed to get vouchers",
          error: err.message,
        });
    }
  },
};
