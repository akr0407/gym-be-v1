const { user, role } = require("../models");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

module.exports = {
  register: async (req, res) => {
    try {
      const { email, password, role_id } = req.body;

      // Cek user sudah ada
      const existing = await user.findOne({ where: { email } });
      if (existing) {
        return res
          .status(400)
          .json({ success: false, message: "Email already registered" });
      }

      const hash = await bcrypt.hash(password, 10);

      const newUser = await user.create({ email, password: hash, role_id });

      return res.json({
        success: true,
        message: "Registration successful",
        data: { uuid: newUser.uuid },
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Registration failed",
        error: err.message,
      });
    }
  },

  login: async (req, res) => {
    try {
      const { email, password } = req.body;

      const found = await user.findOne({
        where: { email },
        include: { model: role, as: "role" },
      });

      if (!found) {
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      }

      const valid = await bcrypt.compare(password, found.password);
      if (!valid) {
        return res
          .status(401)
          .json({ success: false, message: "Invalid credentials" });
      }

      const token = jwt.sign(
        { uuid: found.uuid, role: found.role.name },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      return res.json({
        success: true,
        message: "Login successful",
        data: {
          token,
          role: found.role.name,
          user: {
            uuid: found.uuid,
            email: found.email,
          },
        },
      });
    } catch (err) {
      return res
        .status(500)
        .json({ success: false, message: "Login failed", error: err.message });
    }
  },

  me: async (req, res) => {
    try {
      const current = await user.findOne({
        where: { uuid: req.user.uuid },
        include: { model: role, as: "role" },
      });

      if (!current) {
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      }

      return res.json({
        success: true,
        message: "Authenticated user",
        data: {
          uuid: current.uuid,
          email: current.email,
          role: current.role.name,
        },
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch user info",
        error: err.message,
      });
    }
  },
};
