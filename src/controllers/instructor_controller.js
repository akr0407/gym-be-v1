const { instructor, user } = require("../models");

module.exports = {
  index: async (req, res) => {
    try {
      const { page = 1, limit = 10, search = "" } = req.query;
      const offset = (parseInt(page) - 1) * parseInt(limit);

      const whereClause = search ? { name: { [Op.like]: `%${search}%` } } : {};

      const { count, rows } = await instructor.findAndCountAll({
        where: whereClause,
        include: { model: user, as: "user" },
        order: [["created_at", "DESC"]],
        limit: parseInt(limit),
        offset,
        distinct: true, // ✅ ini penting untuk mencegah duplikasi count
      });

      return res.json({
        success: true,
        message: "Paginated instructor list",
        data: {
          total: count,
          page: parseInt(page),
          total_pages: Math.ceil(count / limit),
          items: rows.map(item => item.toJSON()),
        },
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch instructors",
        error: err.message,
      });
    }
  },

  show: async (req, res) => {
    try {
      const { uuid } = req.params;
      const found = await instructor.findOne({
        where: { uuid },
        include: { model: user, as: "user" },
      });

      if (!found) {
        return res
          .status(404)
          .json({ success: false, message: "Instructor not found" });
      }

      return res.json({
        success: true,
        message: "Instructor detail",
        data: found.toJSON(),
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch instructor",
        error: err.message,
      });
    }
  },

  create: async (req, res) => {
    try {
      const {
        name,
        gender,
        phone,
        email,
        birth_date,
        address,
        specialization,
        status,
        user_uuid,
        pt_commission_percent = 0,
        class_commission_percent = 0,
        account_number = null,
      } = req.body;

      // 🚫 Cek apakah email sudah dipakai oleh instructor lain
      const emailExists = await instructor.findOne({ where: { email } });
      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: "Email sudah terdaftar pada instructor lain",
        });
      }

      // 🚫 Cek apakah user_uuid sudah digunakan
      if (user_uuid) {
        const used = await instructor.findOne({ where: { user_uuid } });
        if (used) {
          return res.status(400).json({
            success: false,
            message: "User already linked to a instructor",
          });
        }
      }

      const created = await instructor.create({
        name,
        gender,
        phone,
        email,
        birth_date,
        address,
        specialization,
        status,
        user_uuid,
        pt_commission_percent,
        class_commission_percent,
        account_number,
      });

      return res.status(201).json({
        success: true,
        message: "Instructor created",
        data: created.toJSON(),
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to create instructor",
        error: err.message,
      });
    }
  },

  update: async (req, res) => {
    try {
      const { uuid } = req.params;
      const {
        name,
        email,
        phone,
        specialization,
        address,
        pt_commission_percent,
        class_commission_percent,
        account_number,
      } = req.body;

      const found = await instructor.findByPk(uuid);
      if (!found) {
        return res
          .status(404)
          .json({ success: false, message: "Instructor not found" });
      }

      Object.assign(found, {
        name,
        email,
        phone,
        specialization,
        address,
        pt_commission_percent,
        class_commission_percent,
        account_number,
      });
      await found.save();

      return res.json({
        success: true,
        message: "Instructor updated",
        data: found.toJSON(),
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to update instructor",
        error: err.message,
      });
    }
  },

  destroy: async (req, res) => {
    try {
      const { uuid } = req.params;
      const found = await instructor.findByPk(uuid);
      if (!found) {
        return res
          .status(404)
          .json({ success: false, message: "Instructor not found" });
      }

      await found.destroy();
      return res.json({
        success: true,
        message: "Instructor deleted",
        data: null,
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to delete instructor",
        error: err.message,
      });
    }
  },

  me: async (req, res) => {
    try {
      const found = await instructor.findOne({
        where: { user_uuid: req.user.uuid },
        include: { model: user, as: "user" },
      });

      if (!found) {
        return res
          .status(404)
          .json({ success: false, message: "Instructor profile not found" });
      }

      return res.json({
        success: true,
        message: "Instructor profile",
        data: found,
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch instructor profile",
        error: err.message,
      });
    }
  },

  map_user: async (req, res) => {
    try {
      const { uuid } = req.params;
      const { user_uuid } = req.body;

      const instructorData = await instructor.findByPk(uuid);
      if (!instructorData) {
        return res
          .status(404)
          .json({ success: false, message: "Instructor not found" });
      }

      if (!user_uuid) {
        return res
          .status(400)
          .json({ success: false, message: "user_uuid is required" });
      }

      const used = await instructor.findOne({ where: { user_uuid } });
      if (used) {
        return res.status(400).json({
          success: false,
          message: "User already mapped to another instructor",
        });
      }

      instructorData.user_uuid = user_uuid;
      await instructorData.save();

      return res.json({
        success: true,
        message: "User mapped to instructor",
        data: instructorData,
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
      const data = await instructor.findAll({
        where: { user_uuid: null },
        order: [["created_at", "DESC"]],
      });

      return res.json({ success: true, message: "Unlinked instructors", data });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch unlinked instructors",
        error: err.message,
      });
    }
  },
};
