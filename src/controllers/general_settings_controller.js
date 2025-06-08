const { general_settings } = require('../models');

module.exports = {
  index: async (req, res) => {
    const data = await general_settings.findAll();
    return res.json({ success: true, message: 'List fetched', data });
  },

  show: async (req, res) => {
    const data = await general_settings.findByPk(req.params.id);
    return res.json({ success: true, message: 'Detail fetched', data });
  },

  create: async (req, res) => {
    const data = await general_settings.create(req.body);
    return res.json({ success: true, message: 'Created', data });
  },

  update: async (req, res) => {
    const data = await general_settings.findByPk(req.params.id);
    await data.update(req.body);
    return res.json({ success: true, message: 'Updated', data });
  },

  destroy: async (req, res) => {
    const data = await general_settings.findByPk(req.params.id);
    await data.destroy();
    return res.json({ success: true, message: 'Deleted', data: null });
  },
};
