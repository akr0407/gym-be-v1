const { member, user } = require("../models");
const { Op } = require("sequelize");

module.exports = {
  index: async (req, res) => {
    try {
      const { page = 1, limit = 10, search = "" } = req.query;
      const offset = (parseInt(page) - 1) * parseInt(limit);

      const whereClause = search ? { name: { [Op.like]: `%${search}%` } } : {};

      const { count, rows } = await member.findAndCountAll({
        where: whereClause,
        include: { model: user, as: "user" },
        order: [["created_at", "DESC"]],
        limit: parseInt(limit),
        offset,
        distinct: true, // ✅ ini penting jika ada relasi
      });

      return res.json({
        success: true,
        message: "Paginated member list",
        data: {
          total: count,
          page: parseInt(req.query.page || 1),
          total_pages: Math.ceil(count / (parseInt(req.query.limit || 10))),
          // PERBAIKAN:
          items: rows.map(item => item.toJSON()),
        },
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch members",
        error: err.message,
      });
    }
  },

  show: async (req, res) => {
    try {
      const { uuid } = req.params;
      const found = await member.findOne({
        where: { uuid },
        include: { model: user, as: "user" },
      });

      if (!found) {
        return res
          .status(404)
          .json({ success: false, message: "Member not found" });
      }

      return res.json({ success: true, message: "Member detail", data: found.toJSON() });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch member",
        error: err.message,
      });
    }
  },

  create: async (req, res) => {
    try {
      let {
        name,
        gender,
        phone,
        email,
        birth_date,
        address,
        status,
        user_uuid,
      } = req.body;

      // Normalisasi "null" jadi null
      if (user_uuid === "null") user_uuid = null;

      // 🚫 Cek email member sudah digunakan
      const emailExists = await member.findOne({ where: { email } });
      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: "Email sudah terdaftar pada member lain",
        });
      }

      // ✅ Validasi user_uuid jika diisi
      if (user_uuid) {
        const exists = await user.findOne({
          where: { uuid: user_uuid, deleted_at: null },
        });
        if (!exists) {
          return res.status(400).json({
            success: false,
            message: "User not found or deleted",
          });
        }

        const used = await member.findOne({ where: { user_uuid } });
        if (used) {
          return res.status(400).json({
            success: false,
            message: "User already linked to a member",
          });
        }
      }

      const created = await member.create({
        name,
        gender,
        phone,
        email,
        birth_date,
        address,
        status,
        user_uuid,
      });

      return res.status(201).json({
        success: true,
        message: "Member created",
        data: created.toJSON(),
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to create member",
        error: err.message,
      });
    }
  },

  update: async (req, res) => {
    try {
      const { uuid } = req.params;
      const { name, gender, phone, email, birth_date, status } = req.body;

      const found = await member.findByPk(uuid);
      if (!found) {
        return res
          .status(404)
          .json({ success: false, message: "Member not found" });
      }

      Object.assign(found, { name, gender, phone, email, birth_date, status });
      await found.save();

      return res.json({
        success: true,
        message: "Member updated",
        data: found.toJSON(),
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to update member",
        error: err.message,
      });
    }
  },

  destroy: async (req, res) => {
    try {
      const { uuid } = req.params;
      const found = await member.findByPk(uuid);
      if (!found) {
        return res
          .status(404)
          .json({ success: false, message: "Member not found" });
      }

      await found.destroy();
      return res.json({ success: true, message: "Member deleted", data: null });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to delete member",
        error: err.message,
      });
    }
  },

  me: async (req, res) => {
    try {
      const found = await member.findOne({
        where: { user_uuid: req.user.uuid },
        include: { model: user, as: "user" },
      });

      if (!found) {
        return res
          .status(404)
          .json({ success: false, message: "Member profile not found" });
      }

      return res.json({
        success: true,
        message: "Member profile",
        data: found.toJSON(),
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch member profile",
        error: err.message,
      });
    }
  },

  map_user: async (req, res) => {
    try {
      const { uuid } = req.params;
      const { user_uuid } = req.body;

      const memberData = await member.findByPk(uuid);
      if (!memberData) {
        return res
          .status(404)
          .json({ success: false, message: "Member not found" });
      }

      if (!user_uuid) {
        return res
          .status(400)
          .json({ success: false, message: "user_uuid is required" });
      }

      const used = await member.findOne({ where: { user_uuid } });
      if (used) {
        return res.status(400).json({
          success: false,
          message: "User already mapped to another member",
        });
      }

      memberData.user_uuid = user_uuid;
      await memberData.save();

      return res.json({
        success: true,
        message: "User mapped to member",
        data: memberData.toJSON(),
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to map user",
        error: err.message,
      });
    }
  },

  unlinked: async (req, res) => {
    try {
      const data = await member.findAll({
        where: { user_uuid: null },
        order: [["created_at", "DESC"]],
      });

      return res.json({ success: true, message: "Unlinked members", data: data.map(item => item.toJSON()) });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch unlinked members",
        error: err.message,
      });
    }
  },
};
