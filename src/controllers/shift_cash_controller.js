const { shift_cash } = require("../models");
const { getSystemSetting } = require("../services/setting_service");

module.exports = {
  async openShift(req, res) {
    try {
      const setting = await getSystemSetting();

      if (!setting.enable_shift_cash) {
        return res.status(403).json({
          success: false,
          message: "Fitur shift kasir dinonaktifkan",
        });
      }

      const active = await shift_cash.findOne({ where: { status: "open" } });
      if (active) {
        return res
          .status(400)
          .json({ success: false, message: "Shift masih terbuka" });
      }

      const { opening_balance } = req.body;
      const data = await shift_cash.create({
        opened_at: new Date(),
        opening_balance,
        status: "open",
      });

      res.json({ success: true, message: "Shift kasir dibuka", data });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  async closeShift(req, res) {
    try {
      const active = await shift_cash.findOne({ where: { status: "open" } });
      if (!active) {
        return res
          .status(400)
          .json({ success: false, message: "Tidak ada shift terbuka" });
      }

      const { closing_balance } = req.body;

      active.closed_at = new Date();
      active.closing_balance = closing_balance;
      active.status = "closed";
      await active.save();

      res.json({ success: true, message: "Shift kasir ditutup", data: active });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  async list(req, res) {
    try {
      const data = await shift_cash.findAll({ order: [["opened_at", "DESC"]] });
      res.json({ success: true, message: "List shift kasir", data });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },
};
