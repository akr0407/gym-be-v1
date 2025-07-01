const { attendance, member, memberships } = require("../models");
const { Op } = require("sequelize");
const QRCode = require("qrcode");

module.exports = {
  // Get All History
  all: async (req, res) => {
    try {
      const list = await attendance.findAll({
        include: [
          {
            model: member,
            as: "member",
            attributes: ["uuid", "name", "status"],
          },
        ],
        order: [["checkin_time", "DESC"]],
      });

      return res.json({
        success: true,
        message: "Riwayat kehadiran semua member",
        data: list.map((i) => i.toJSON()),
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  },

  // Generate QR
  generateQR: async (req, res) => {
    try {
      const memberData = await member.findOne({
        where: { user_uuid: req.user.uuid },
      });
      if (!memberData)
        return res
          .status(404)
          .json({ success: false, message: "Member data not found" });

      const qrData = memberData.uuid;
      const qrImage = await QRCode.toDataURL(qrData); // base64 PNG

      return res.json({
        success: true,
        message: "QR Code berhasil dibuat",
        data: { member_uuid: qrData, qr_image: qrImage },
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  },

  // Scan QR Validation
  validateMemberQR: async (req, res) => {
    try {
      const { member_uuid } = req.body;
      if (!member_uuid) {
        return res
          .status(400)
          .json({ success: false, message: "member_uuid is required" });
      }

      const found = await member.findOne({ where: { uuid: member_uuid } });

      if (!found) {
        return res
          .status(404)
          .json({ success: false, message: "Member tidak ditemukan" });
      }

      return res.json({
        success: true,
        message: "QR valid",
        data: {
          uuid: found.uuid,
          name: found.name,
          status: found.status,
        },
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  },

  // === Staff/Admin Scan QR (Create Attendance) ===
  create: async (req, res) => {
    try {
      const { member_uuid } = req.body;

      // === Cek apakah membership aktif ===
      const now = new Date();
      const activeMembership = await memberships.findOne({
        where: {
          member_uuid,
          start_date: { [Op.lte]: new Date() },
          end_date: { [Op.gte]: new Date() },
        },
      });

      if (!activeMembership) {
        return res.status(400).json({
          success: false,
          message: "Member tidak memiliki membership aktif",
        });
      }

      // === Catat kehadiran ===
      const newCheckin = await attendance.create({
        member_uuid,
        checkin_time: now,
      });

      return res.json({
        success: true,
        message: "Kehadiran berhasil dicatat",
        data: newCheckin.toJSON(),
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  },

  // === Member See Own History ===
  myHistory: async (req, res) => {
    try {
      const list = await attendance.findAll({
        where: { member_uuid: req.params.member_uuid },
        order: [["checkin_time", "DESC"]],
      });
      return res.json({
        success: true,
        message: "Riwayat kehadiran member",
        data: list.map((i) => i.toJSON()),
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  },

  byMember: async (req, res) => {
    try {
      const list = await attendance.findAll({
        where: { member_uuid: req.params.member_uuid },
        include: [{ model: member, as: "member" }],
        order: [["checkin_time", "DESC"]],
      });
      return res.json({
        success: true,
        message: "Riwayat kehadiran ditemukan",
        data: list.map((i) => i.toJSON()),
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  },
};
