const {
  class_template,
  class_package,
  class_session,
  class_access_credit,
  class_booking,
} = require("../models");
const ClassService = require("../services/class_service");

module.exports = {
  // === CLASS TEMPLATES ===
  template_index: async (req, res) => {
    const data = await class_template.findAll();
    res.json({
      success: true,
      message: "OK",
      data: data.map((d) => d.toJSON()),
    });
  },

  template_show: async (req, res) => {
    const data = await class_template.findByPk(req.params.id);
    if (!data)
      return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true, message: "OK", data: data.toJSON() });
  },

  template_create: async (req, res) => {
    const data = await class_template.create(req.body);
    res.json({
      success: true,
      message: "Template created",
      data: data.toJSON(),
    });
  },

  template_update: async (req, res) => {
    const data = await class_template.findByPk(req.params.id);
    if (!data)
      return res.status(404).json({ success: false, message: "Not found" });
    await data.update(req.body);
    res.json({
      success: true,
      message: "Template updated",
      data: data.toJSON(),
    });
  },

  template_destroy: async (req, res) => {
    const data = await class_template.findByPk(req.params.id);
    if (!data)
      return res.status(404).json({ success: false, message: "Not found" });
    await data.destroy();
    res.json({ success: true, message: "Template deleted" });
  },

  // === CLASS PACKAGES ===
  package_index: async (req, res) => {
    const data = await class_package.findAll({ include: "template" });
    res.json({
      success: true,
      message: "OK",
      data: data.map((d) => d.toJSON()),
    });
  },

  package_show: async (req, res) => {
    const data = await class_package.findByPk(req.params.id, {
      include: "template",
    });
    if (!data)
      return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true, message: "OK", data: data.toJSON() });
  },

  package_create: async (req, res) => {
    const data = await class_package.create(req.body);
    res.json({
      success: true,
      message: "Package created",
      data: data.toJSON(),
    });
  },

  package_update: async (req, res) => {
    const data = await class_package.findByPk(req.params.id);
    if (!data)
      return res.status(404).json({ success: false, message: "Not found" });
    await data.update(req.body);
    res.json({
      success: true,
      message: "Package updated",
      data: data.toJSON(),
    });
  },

  package_destroy: async (req, res) => {
    const data = await class_package.findByPk(req.params.id);
    if (!data)
      return res.status(404).json({ success: false, message: "Not found" });
    await data.destroy();
    res.json({ success: true, message: "Package deleted" });
  },

  // === CLASS SESSIONS ===
  session_index: async (req, res) => {
    const data = await class_session.findAll({
      include: ["template", "instructor"],
    });
    res.json({
      success: true,
      message: "OK",
      data: data.map((d) => d.toJSON()),
    });
  },

  session_show: async (req, res) => {
    const data = await class_session.findByPk(req.params.id, {
      include: ["template", "instructor"],
    });
    if (!data)
      return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true, message: "OK", data: data.toJSON() });
  },

  session_create: async (req, res) => {
    const data = await class_session.create(req.body);
    res.json({
      success: true,
      message: "Session created",
      data: data.toJSON(),
    });
  },

  session_update: async (req, res) => {
    const data = await class_session.findByPk(req.params.id);
    if (!data)
      return res.status(404).json({ success: false, message: "Not found" });
    await data.update(req.body);
    res.json({
      success: true,
      message: "Session updated",
      data: data.toJSON(),
    });
  },

  session_destroy: async (req, res) => {
    const data = await class_session.findByPk(req.params.id);
    if (!data)
      return res.status(404).json({ success: false, message: "Not found" });
    await data.destroy();
    res.json({ success: true, message: "Session deleted" });
  },

  // === CLASS ACCESS CREDITS ===
  credit_index: async (req, res) => {
    const data = await class_access_credit.findAll({ include: "package" });
    res.json({
      success: true,
      message: "OK",
      data: data.map((d) => d.toJSON()),
    });
  },

  credit_show: async (req, res) => {
    const data = await class_access_credit.findByPk(req.params.id, {
      include: "package",
    });
    if (!data)
      return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true, message: "OK", data: data.toJSON() });
  },

  credit_create: async (req, res) => {
    const data = await class_access_credit.create(req.body);
    res.json({ success: true, message: "Credit created", data: data.toJSON() });
  },

  credit_update: async (req, res) => {
    const data = await class_access_credit.findByPk(req.params.id);
    if (!data)
      return res.status(404).json({ success: false, message: "Not found" });
    await data.update(req.body);
    res.json({ success: true, message: "Credit updated", data: data.toJSON() });
  },

  credit_destroy: async (req, res) => {
    const data = await class_access_credit.findByPk(req.params.id);
    if (!data)
      return res.status(404).json({ success: false, message: "Not found" });
    await data.destroy();
    res.json({ success: true, message: "Credit deleted" });
  },

  // === CLASS BOOKINGS ===
  booking_index: async (req, res) => {
    const data = await class_booking.findAll({
      include: ["session", "credit"],
    });
    res.json({
      success: true,
      message: "OK",
      data: data.map((d) => d.toJSON()),
    });
  },

  booking_show: async (req, res) => {
    const data = await class_booking.findByPk(req.params.id, {
      include: ["session", "credit"],
    });
    if (!data)
      return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true, message: "OK", data: data.toJSON() });
  },

  booking_create: async (req, res) => {
    try {
      const data = await class_booking.create(req.body);
      res.json({
        success: true,
        message: "Berhasil melakukan booking kelas",
        data: data.toJSON(),
      });
    } catch (err) {
      res.status(400).json({
        success: false,
        message: err.message || "Gagal booking kelas",
      });
    }
  },

  booking_update: async (req, res) => {
    const data = await class_booking.findByPk(req.params.id);
    if (!data)
      return res
        .status(404)
        .json({ success: false, message: "Booking tidak ditemukan" });

    const newStatus = req.body.status;
    const classAccessId = data.class_access_id; // pakai kolom `class_access_id` INTEGER

    if (newStatus === "attended" && data.status !== "attended") {
      const credit = await class_access_credit.findByPk(classAccessId);
      if (!credit)
        return res
          .status(400)
          .json({ success: false, message: "Kredit tidak ditemukan" });

      if (credit.remaining_sessions <= 0)
        return res
          .status(400)
          .json({ success: false, message: "Sisa kredit habis" });

      await credit.decrement("remaining_sessions");
    }

    await data.update({ status: req.body.status });
    res.json({
      success: true,
      message: "Status booking berhasil diubah",
      data: data.toJSON(),
    });
  },

  booking_destroy: async (req, res) => {
    const data = await class_booking.findByPk(req.params.id);
    if (!data)
      return res.status(404).json({ success: false, message: "Not found" });
    await data.destroy();
    res.json({ success: true, message: "Booking deleted" });
  },
};
