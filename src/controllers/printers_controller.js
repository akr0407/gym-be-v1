const { printers } = require('../models');

module.exports = {
  index: async (req, res) => {
    const data = await printers.findAll();
    return res.json({ success: true, message: 'List fetched', data });
  },

  show: async (req, res) => {
    const data = await printers.findByPk(req.params.id);
    return res.json({ success: true, message: 'Detail fetched', data });
  },

  create: async (req, res) => {
    const data = await printers.create({
      url_print_agent: req.body.url_print_agent,
      printer: req.body.printer,
      printer_type: req.body.printer_type || 'struk' // default if not provided
    });
    return res.json({ success: true, message: 'Created', data });
  },

  update: async (req, res) => {
    const data = await printers.findByPk(req.params.id);
    await data.update({
      url_print_agent: req.body.url_print_agent,
      printer: req.body.printer,
      printer_type: req.body.printer_type || data.printer_type
    });
    return res.json({ success: true, message: 'Updated', data });
  },

  destroy: async (req, res) => {
    const data = await printers.findByPk(req.params.id);
    await data.destroy();
    return res.json({ success: true, message: 'Deleted', data: null });
  }
};
