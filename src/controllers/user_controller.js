const { user, role, member, instructor } = require("../models");
const bcrypt = require("bcrypt");

module.exports = {
  index: async (req, res) => {
    try {
      const users = await user.findAll({
        include: { model: role, as: "role" },
      });
      return res.json({
        success: true,
        message: "User list",
        data: users.map((u) => u.toJSON()),
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch users",
        error: err.message,
      });
    }
  },

  show: async (req, res) => {
    try {
      const { uuid } = req.params;
      const found = await user.findOne({
        where: { uuid },
        include: { model: role, as: "role" },
      });

      const plain = found.toJSON();
      const data = {
        ...plain,
        role: plain.role?.name || null, // Meratakan object role menjadi string nama
      };

      return res.json({ success: true, message: "User detail", data });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch user",
        error: err.message,
      });
    }
  },

  create: async (req, res) => {
    try {
      const { email, password, role_id } = req.body;

      const exists = await user.findOne({ where: { email } });
      if (exists) {
        return res
          .status(400)
          .json({ success: false, message: "Email already in use" });
      }

      const hash = await bcrypt.hash(password, 10);
      const created = await user.create({ email, password: hash, role_id });

      return res
        .status(201)
        .json({ success: true, message: "User created", data: created.toJSON() });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to create user",
        error: err.message,
      });
    }
  },

  update: async (req, res) => {
    try {
      const { uuid } = req.params;
      const { email, password, role_id } = req.body;

      const userData = await user.findByPk(uuid);
      if (!userData) {
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      }

      if (email && email !== userData.email) {
        const exists = await user.findOne({ where: { email } });
        if (exists) {
          return res
            .status(400)
            .json({ success: false, message: "Email already in use" });
        }
        userData.email = email;
      }

      if (password) {
        const bcrypt = require("bcryptjs");
        const hashed = await bcrypt.hash(password, 10);
        userData.password = hashed;
      }

      if (role_id) userData.role_id = role_id;

      await userData.save();

      return res.json({
        success: true,
        message: "User updated",
        data: userData.toJSON(),
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to update user",
        error: err.message,
      });
    }
  },

  destroy: async (req, res) => {
    try {
      const { uuid } = req.params;
      const found = await user.findByPk(uuid);
      if (!found) {
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      }

      await found.destroy();
      return res.json({ success: true, message: "User deleted", data: null });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to delete user",
        error: err.message,
      });
    }
  },

  indexAvailable: async (req, res) => {
    try {
      const users = await user.findAll({
        attributes: ["uuid", "email", "role_id", "created_at", "updated_at"],
        include: [
          {
            model: role,
            as: "role",
            attributes: ["name"],
          },
          { association: "member", required: false },
          { association: "instructor", required: false },
        ],
        where: {
          "$member.user_uuid$": null,
          "$instructor.user_uuid$": null,
        },
      });

      const data = users.map((u) => {
        const plain = u.get({ plain: true });
        return {
          ...plain,
          role: plain.role?.name || null, // flatten role
        };
      });

      return res.json({
        success: true,
        message: "Available users for mapping",
        data,
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch available users",
        error: err.message,
      });
    }
  },

  map_member: async (req, res) => {
    try {
      const { uuid } = req.params;
      const { member_uuid } = req.body;

      const userData = await user.findByPk(uuid);
      if (!userData)
        return res
          .status(404)
          .json({ success: false, message: "User not found" });

      const memberData = await member.findByPk(member_uuid);
      if (!memberData)
        return res
          .status(404)
          .json({ success: false, message: "Member not found" });

      if (memberData.user_uuid) {
        return res
          .status(400)
          .json({ success: false, message: "Member already linked to a user" });
      }

      // 🔒 Cek apakah user sudah termapping ke member lain
      const existing = await member.findOne({
        where: {
          user_uuid: uuid,
          uuid: { [require("sequelize").Op.ne]: member_uuid }, // pastikan bukan diri sendiri
        },
      });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: "User already linked to another member",
        });
      }

      memberData.user_uuid = uuid;
      await memberData.save();

      return res.json({
        success: true,
        message: "Member linked to user",
        data: memberData.toJSON(),
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to map member",
        error: err.message,
      });
    }
  },

  map_instructor: async (req, res) => {
    try {
      const { uuid } = req.params;
      const { instructor_uuid } = req.body;

      const userData = await user.findByPk(uuid);
      if (!userData)
        return res
          .status(404)
          .json({ success: false, message: "User not found" });

      const instructorData = await instructor.findByPk(instructor_uuid);
      if (!instructorData)
        return res
          .status(404)
          .json({ success: false, message: "Instructor not found" });

      if (instructorData.user_uuid) {
        return res.status(400).json({
          success: false,
          message: "Instructor already linked to a user",
        });
      }

      instructorData.user_uuid = uuid;
      await instructorData.save();

      return res.json({
        success: true,
        message: "Instructor linked to user",
        data: instructorData.toJSON(),
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to map instructor",
        error: err.message,
      });
    }
  },

  getRoles: async (req, res) => {
    try {
      const data = await role.findAll({
        attributes: ["id", "name"],
        order: [["id", "ASC"]],
      });
      return res.json({ success: true, message: "Role list fetched", data: data.map(r => r.toJSON())  });
    } catch (err) {
      return res
        .status(500)
        .json({ success: false, message: "Error fetching roles", data: err });
    }
  },
};
