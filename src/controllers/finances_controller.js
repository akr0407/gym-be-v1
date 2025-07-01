const { finances } = require("../models");

module.exports = {
  index: async (req, res) => {
    const data = await finances.findAll();
    return res.json({
      success: true,
      message: "List fetched",
      data: data.map((d) => d.toJSON()),
    });
  },

  show: async (req, res) => {
    const data = await finances.findByPk(req.params.id);
    return res.json({
      success: true,
      message: "Detail fetched",
      data: data ? data.toJSON() : null,
    });
  },

  create: async (req, res) => {
    const data = await finances.create(req.body);
    return res.json({ success: true, message: "Created", data: data.toJSON() });
  },

  update: async (req, res) => {
    const data = await finances.findByPk(req.params.id);
    if (!data)
      return res.status(404).json({ success: false, message: "Not found" });
    await data.update(req.body);
    return res.json({ success: true, message: "Updated", data: data.toJSON() });
  },

  destroy: async (req, res) => {
    const data = await finances.findByPk(req.params.id);
    if (!data)
      return res.status(404).json({ success: false, message: "Not found" });
    await data.destroy();
    return res.json({ success: true, message: "Deleted", data: null });
  },
};
