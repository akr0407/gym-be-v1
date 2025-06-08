const { membership_type } = require("../models");
const { Op } = require("sequelize");

module.exports = {
  index: async (req, res) => {
    try {
      const {
        page = 1,
        limit = 10,
        search = "",
        status,
        packet_type,
      } = req.query;
      const offset = (parseInt(page) - 1) * parseInt(limit);

      const where = {};

      if (search) {
        where.packet = { [Op.like]: `%${search}%` };
      }

      if (status) {
        where.status = status;
      }

      if (packet_type) {
        where.packet_type = packet_type;
      }

      const { count, rows } = await membership_type.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset,
        order: [["created_at", "DESC"]],
      });

      return res.json({
        success: true,
        message: "Membership type list",
        data: {
          total: count,
          page: parseInt(page),
          total_pages: Math.ceil(count / limit),
          items: rows,
        },
      });
    } catch (err) {
      return res
        .status(500)
        .json({
          success: false,
          message: "Failed to fetch membership types",
          error: err.message,
        });
    }
  },

  show: async (req, res) => {
    try {
      const { uuid } = req.params;
      const item = await membership_type.findByPk(uuid);

      if (!item) {
        return res
          .status(404)
          .json({ success: false, message: "Membership type not found" });
      }

      return res.json({
        success: true,
        message: "Membership type detail",
        data: item,
      });
    } catch (err) {
      return res
        .status(500)
        .json({
          success: false,
          message: "Failed to fetch detail",
          error: err.message,
        });
    }
  },

  create: async (req, res) => {
    try {
      const { packet } = req.body;

      // 🚫 Cek apakah nama packet sudah dipakai
      const exists = await membership_type.findOne({ where: { packet } });
      if (exists) {
        return res.status(400).json({
          success: false,
          message: "Nama paket sudah terdaftar",
        });
      }

      const data = await membership_type.create(req.body);
      return res.status(201).json({
        success: true,
        message: "Membership type created",
        data,
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to create",
        error: err.message,
      });
    }
  },

  update: async (req, res) => {
    try {
      const { uuid } = req.params;
      const item = await membership_type.findByPk(uuid);

      if (!item) {
        return res
          .status(404)
          .json({ success: false, message: "Membership type not found" });
      }

      await item.update(req.body);

      return res.json({
        success: true,
        message: "Membership type updated",
        data: item,
      });
    } catch (err) {
      return res
        .status(500)
        .json({
          success: false,
          message: "Failed to update",
          error: err.message,
        });
    }
  },

  destroy: async (req, res) => {
    try {
      const { uuid } = req.params;
      const item = await membership_type.findByPk(uuid);

      if (!item) {
        return res
          .status(404)
          .json({ success: false, message: "Membership type not found" });
      }

      await item.destroy();
      return res.json({
        success: true,
        message: "Membership type deleted",
        data: null,
      });
    } catch (err) {
      return res
        .status(500)
        .json({
          success: false,
          message: "Failed to delete",
          error: err.message,
        });
    }
  },
};
