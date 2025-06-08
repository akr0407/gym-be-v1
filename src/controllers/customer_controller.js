const { customer, member } = require("../models");
const { Op } = require("sequelize");
const { v4: uuidv4 } = require("uuid");

module.exports = {
  // === CREATE CUSTOMER ===
  create: async (req, res) => {
    try {
      const { name, email, phone, member_uuid } = req.body;

      // 🚫 Cek apakah email sudah terdaftar di customer lain
      const emailExists = await customer.findOne({ where: { email } });
      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: "Email sudah terdaftar pada customer lain",
        });
      }

      const data = await customer.create({
        uuid: uuidv4(),
        name,
        email,
        phone,
        member_uuid: member_uuid || null,
      });

      return res.json({
        success: true,
        message: "Customer berhasil ditambahkan",
        data,
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Gagal menambahkan customer",
        error: err.message,
      });
    }
  },

  // === GET ALL CUSTOMERS with SEARCH + PAGINATION ===
  index: async (req, res) => {
    try {
      const { page = 1, limit = 10, search = "", type = "all" } = req.query;
      const offset = (page - 1) * limit;

      const whereClause = {
        ...(search && {
          [Op.or]: [
            { name: { [Op.like]: `%${search}%` } },
            { email: { [Op.like]: `%${search}%` } },
            { phone: { [Op.like]: `%${search}%` } },
          ],
        }),
        ...(type === "guest" && { member_uuid: null }),
        ...(type === "member" && { member_uuid: { [Op.ne]: null } }),
      };

      const { rows, count } = await customer.findAndCountAll({
        where: whereClause,
        include: [{ model: member, as: "member" }],
        offset: parseInt(offset),
        limit: parseInt(limit),
        order: [["created_at", "DESC"]],
      });

      return res.json({
        success: true,
        message: "Daftar customer berhasil diambil",
        data: {
          items: rows,
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit),
        },
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Gagal mengambil data customer",
        error: err.message,
      });
    }
  },

  // === GET DETAIL CUSTOMER BY UUID ===
  show: async (req, res) => {
    try {
      const { uuid } = req.params;

      const data = await customer.findOne({
        where: { uuid },
        include: [{ model: member, as: "member" }],
      });

      if (!data) {
        return res
          .status(404)
          .json({ success: false, message: "Customer tidak ditemukan" });
      }

      return res.json({
        success: true,
        message: "Detail customer berhasil diambil",
        data,
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Gagal mengambil data customer",
        error: err.message,
      });
    }
  },

  // === UPDATE CUSTOMER ===
  update: async (req, res) => {
    try {
      const { uuid } = req.params;
      const { name, email, phone, member_uuid } = req.body;

      const data = await customer.findOne({ where: { uuid } });
      if (!data) {
        return res
          .status(404)
          .json({ success: false, message: "Customer tidak ditemukan" });
      }

      await data.update({
        name,
        email,
        phone,
        member_uuid: member_uuid || null,
      });

      return res.json({
        success: true,
        message: "Customer berhasil diperbarui",
        data,
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Gagal memperbarui customer",
        error: err.message,
      });
    }
  },

  // === DELETE CUSTOMER ===
  destroy: async (req, res) => {
    try {
      const { uuid } = req.params;

      const data = await customer.findOne({ where: { uuid } });
      if (!data) {
        return res
          .status(404)
          .json({ success: false, message: "Customer tidak ditemukan" });
      }

      await data.destroy();

      return res.json({
        success: true,
        message: "Customer berhasil dihapus",
        data: null,
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Gagal menghapus customer",
        error: err.message,
      });
    }
  },
};
