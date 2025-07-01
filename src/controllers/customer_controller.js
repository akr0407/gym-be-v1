const { customer, member } = require("../models");
const { v4: uuidv4 } = require("uuid");
const { Op } = require("sequelize");

module.exports = {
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
        distinct: true, // ✅ ini penting agar count tetap akurat
      });

      return res.json({
        success: true,
        message: "Daftar customer berhasil diambil",
        data: {
          items: rows.map((r) => r.toJSON()),
          total: count,
          page: parseInt(req.query.page || 1),
          limit: parseInt(req.query.limit || 10),
          totalPages: Math.ceil(count / parseInt(req.query.limit || 10)),
        },
      });
    } catch (err) {
      return res
        .status(500)
        .json({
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
        data: data.toJSON(),
      });
    } catch (err) {
      return res
        .status(500)
        .json({
          success: false,
          message: "Gagal mengambil data customer",
          error: err.message,
        });
    }
  },

  // === CREATE ===
  create: async (req, res) => {
    try {
      const { name, email, phone, member_uuid } = req.body;

      // Cek email
      const emailUsed = await customer.findOne({ where: { email } });
      if (emailUsed) {
        return res.status(400).json({
          success: false,
          message: "Email sudah digunakan oleh customer lain",
        });
      }

      // Cek member_uuid
      if (member_uuid) {
        const memberUsed = await customer.findOne({ where: { member_uuid } });
        if (memberUsed) {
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
        data: data.toJSON(),
      });
    } catch (err) {
      return res
        .status(500)
        .json({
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
        return res.status(404).json({
          success: false,
          message: "Customer tidak ditemukan",
        });
      }

      // Cek email jika diganti
      const emailUsed = await customer.findOne({
        where: {
          email,
          uuid: { [Op.ne]: uuid },
        },
      });
      if (emailUsed) {
        return res.status(400).json({
          success: false,
          message: "Email sudah digunakan oleh customer lain",
        });
      }

      // Cek member_uuid jika diganti
      if (member_uuid) {
        const memberUsed = await customer.findOne({
          where: {
            member_uuid,
            uuid: { [Op.ne]: uuid },
          },
        });
        if (memberUsed) {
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
        data: data.toJSON(),
      });
    } catch (err) {
      return res
        .status(500)
        .json({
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
        data: data.map((m) => m.toJSON()),
      });
    } catch (err) {
      return res
        .status(500)
        .json({
          success: false,
          message: "Gagal mengambil data",
          error: err.message,
        });
    }
  },
};
