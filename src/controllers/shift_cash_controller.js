const { sequelize, shift_cash, user } = require("../models");
const { getSystemSetting } = require("../services/setting_service");

module.exports = {
  async openShift(req, res) {
    const t = await sequelize.transaction();
    try {
      // ... (logika awal tetap sama)
      const { opening_balance } = req.body;
      const data = await shift_cash.create(
        {
          opened_at: new Date(),
          opening_balance,
          status: "open",
          opened_by: req.user.uuid, // Langsung gunakan req.user.uuid
        },
        { transaction: t }
      );

      await t.commit();
      // UBAH DI SINI: Gunakan .toJSON()
      res.json({ success: true, message: "Shift kasir berhasil dibuka", data: data.toJSON() });
    } catch (err) {
      if (t && !t.finished) await t.rollback();
      res.status(500).json({ success: false, message: err.message });
    }
  },

  async closeShift(req, res) {
    const t = await sequelize.transaction();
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
      
      const data = await active.save({ transaction: t });

      await t.commit();
      // UBAH DI SINI: Gunakan .toJSON()
      res.json({
        success: true,
        message: "Shift kasir berhasil ditutup.",
        data: data.toJSON(),
      });
    } catch (err) {
      if (t && !t.finished) await t.rollback();
      res.status(500).json({ success: false, message: err.message });
    }
  },

  async list(req, res) {
    try {
      const data = await shift_cash.findAll({
        order: [["opened_at", "DESC"]],
        include: [
          {
            model: user,
            as: "opener",
            attributes: ["uuid", "email"],
          },
          {
            model: user,
            as: "closer",
            attributes: ["uuid", "email"],
          },
        ],
      });
      // UBAH DI SINI: Gunakan .map() untuk mengubah setiap item menjadi JSON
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