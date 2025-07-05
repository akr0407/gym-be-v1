const { shift_cash, user } = require("../models");
const ShiftCashService = require("../services/shift_cash_service");

module.exports = {
  async openShift(req, res) {
    try {
      const { opening_balance } = req.body;
      const user_uuid = req.user.uuid; // Asumsi UUID user ada di req.user

      const newShift = await ShiftCashService.openCashShift(opening_balance, user_uuid);

      res.json({
        success: true,
        message: "Shift kasir berhasil dibuka",
        data: newShift.toJSON(),
      });
    } catch (err) {
      // Service akan melempar error jika validasi gagal
      res.status(400).json({ success: false, message: err.message });
    }
  },

  async closeShift(req, res) {
    try {
      const { closing_balance } = req.body;
      const user_uuid = req.user.uuid;

      const closedShift = await ShiftCashService.closeCashShift(closing_balance, user_uuid);
      
      res.json({
        success: true,
        message: "Shift kasir berhasil ditutup.",
        data: closedShift.toJSON(),
      });
    } catch (err) {
      res.status(400).json({ success: false, message: err.message });
    }
  },

  async list(req, res) {
    try {
      const data = await shift_cash.findAll({
        order: [["opened_at", "DESC"]],
        include: [
          { model: user, as: "opener", attributes: ["uuid", "email"] },
          { model: user, as: "closer", attributes: ["uuid", "email"] },
        ],
      });
      
      res.json({
        success: true,
        message: "Daftar shift kasir berhasil diambil",
        data: data.map(item => item.toJSON()),
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },
};