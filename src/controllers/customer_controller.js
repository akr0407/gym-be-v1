const { customer, member_uuid } = require("../models");
const { v4: uuidv4 } = require("uuid");
const { Op } = require("sequelize");

module.exports = {
  // === GET LIST ===
  index: async (req, res) => {
    try {
      const data = await customer.findAll();
      return res.json({
        success: true,
        message: "Customer list fetched",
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

  // === DETAIL ===
  show: async (req, res) => {
    try {
      const data = await customer.findByPk(req.params.uuid);
      if (!data) {
        return res
          .status(404)
          .json({ success: false, message: "Customer tidak ditemukan" });
      }
      return res.json({ success: true, message: "Customer detail", data });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Gagal mengambil detail customer",
        error: err.message,
      });
    }
  },

  // === CREATE ===
  create: async (req, res) => {
    try {
      const { name, email, phone, member_uuid } = req.body;

      if (member_uuid) {
        const exists = await customer.findOne({ where: { member_uuid } });
        if (exists) {
          return res.status(400).json({
            success: false,
            message: "Member sudah ditautkan ke customer lain",
          });
        }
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

  // === UPDATE ===
  update: async (req, res) => {
    try {
      const { uuid } = req.params;
      const { name, email, phone, member_uuid } = req.body;

      const data = await customer.findByPk(uuid);
      if (!data) {
        return res
          .status(404)
          .json({ success: false, message: "Customer tidak ditemukan" });
      }

      if (member_uuid) {
        const exists = await customer.findOne({
          where: {
            member_uuid,
            uuid: { [Op.ne]: uuid },
          },
        });
        if (exists) {
          return res.status(400).json({
            success: false,
            message: "Member sudah ditautkan ke customer lain",
          });
        }
      }

      await data.update({ name, email, phone, member_uuid });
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

  // === DELETE ===
  destroy: async (req, res) => {
    try {
      const data = await customer.findByPk(req.params.uuid);
      if (!data) {
        return res
          .status(404)
          .json({ success: false, message: "Customer tidak ditemukan" });
      }

      await data.destroy();
      return res.json({
        success: true,
        message: "Customer dihapus",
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

  availableMembers: async (req, res) => {
    try {
      const data = await member.findAll({
        where: {
          user_uuid: { [Op.ne]: null },
          uuid: {
            [Op.notIn]: sequelize.literal(`(
            SELECT member_uuid FROM customers WHERE member_uuid IS NOT NULL
          )`),
          },
        },
      });

      return res.json({
        success: true,
        message: "Daftar member yang belum di-mapping customer",
        data,
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Gagal mengambil data",
        error: err.message,
      });
    }
  },
};
