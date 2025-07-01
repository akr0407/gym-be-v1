const { notifications } = require('../models');

module.exports = {
  index: async (req, res) => {
    const data = await notifications.findAll();
    return res.json({ success: true, message: 'List fetched', data: data.map(d => d.toJSON())  });
  },

  show: async (req, res) => {
    const data = await notifications.findByPk(req.params.id);
    return res.json({ success: true, message: 'Detail fetched', data: data ? data.toJSON() : null  });
  },

  create: async (req, res) => {
    const data = await notifications.create(req.body);
    return res.json({ success: true, message: 'Created', data: data.toJSON()  });
  },

  update: async (req, res) => {
    const data = await notifications.findByPk(req.params.id);
    await data.update(req.body);
    return res.json({ success: true, message: 'Updated', data: data.toJSON()  });
  },

  destroy: async (req, res) => {
    const data = await notifications.findByPk(req.params.id);
    await data.destroy();
    return res.json({ success: true, message: 'Deleted', data: null });
  },
};
