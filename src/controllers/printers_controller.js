const { printers } = require("../models");

module.exports = {
  index: async (req, res) => {
    const data = await printers.findAll();
    return res.json({ success: true, message: "List fetched", data: data.map(d => d.toJSON()) });
  },

  show: async (req, res) => {
    const data = await printers.findByPk(req.params.id);
    return res.json({ success: true, message: "Detail fetched", data: data ? data.toJSON() : null });
  },

  getByType: async (req, res) => {
    try {
      const { type } = req.params;
      const data = await printers.findOne({ where: { printer_type: type } });

      if (!data) {
        return res
          .status(404)
          .json({ success: false, message: "Printer tidak ditemukan" });
      }

      return res.json({ success: true, message: "Printer ditemukan", data: data.toJSON()  });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Gagal mengambil data printer",
        error: err.message,
      });
    }
  },

  create: async (req, res) => {
    try {
      const { url_print_agent, printers: printerMap } = req.body;

      if (!url_print_agent || !printerMap || typeof printerMap !== "object") {
        return res.status(400).json({
          success: false,
          message: "Invalid payload",
        });
      }

      for (const type in printerMap) {
        if (!printerMap[type]) continue;

        const exists = await printers.findOne({
          where: { printer_type: type },
        });

        if (exists) {
          return res.status(400).json({
            success: false,
            message: "Printer type yang di input sudah ada",
          });
        }

        await printers.create({
          url_print_agent,
          printer: printerMap[type],
          printer_type: type,
        });
      }

      return res.status(201).json({
        success: true,
        message: "Printer berhasil disimpan",
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Gagal menyimpan pengaturan printer",
        error: err.message,
      });
    }
  },

  update: async (req, res) => {
    try {
      const { url_print_agent, printers: printerMap } = req.body;

      if (!url_print_agent || !printerMap || typeof printerMap !== "object") {
        return res.status(400).json({
          success: false,
          message: "Invalid payload",
        });
      }

      const updated = [];

      for (const [printer_type, printer] of Object.entries(printerMap)) {
        const existing = await printers.findOne({ where: { printer_type } });

        if (existing) {
          await existing.update({ url_print_agent, printer });
          updated.push(existing);
        } else {
          const created = await printers.create({
            url_print_agent,
            printer,
            printer_type,
          });
          updated.push(created);
        }
      }

      return res.json({
        success: true,
        message: "Pengaturan printer berhasil diperbarui",
        data: updated.map(item => item.toJSON()),
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Gagal memperbarui pengaturan printer",
        error: err.message,
      });
    }
  },

  destroy: async (req, res) => {
    const data = await printers.findByPk(req.params.id);
    await data.destroy();
    return res.json({ success: true, message: "Deleted", data: null });
  },
};
