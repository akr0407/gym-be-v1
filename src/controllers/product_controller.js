const { product } = require('../models');
const { Op } = require('sequelize');
const { v4: uuidv4 } = require('uuid');

module.exports = {
  // === CREATE PRODUCT ===
  create: async (req, res) => {
    try {
      const {
        name,
        category,
        price,
        status,
        is_stockable,
        stock,
        desc,
        is_customized,
        custom_options
      } = req.body;

      const data = await product.create({
        uuid: uuidv4(),
        name,
        category,
        price,
        status,
        is_stockable,
        stock,
        desc,
        is_customized,
        custom_options
      });

      return res.json({
        success: true,
        message: 'Product created successfully',
        data: data.toJSON()
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to create product', error: err.message });
    }
  },

  // === GET ALL WITH FILTER + PAGINATION ===
  index: async (req, res) => {
    try {
      const { q = '', page = 1, limit = 10, category } = req.query;
      const offset = (parseInt(page) - 1) * parseInt(limit);

      const where = {
        [Op.or]: [
          { name: { [Op.like]: `%${q}%` } },
          { category: { [Op.like]: `%${q}%` } }
        ]
      };

      if (category) {
        where.category = category;
      }

      const { count, rows } = await product.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset,
        order: [['created_at', 'DESC']]
      });

      return res.json({
        success: true,
        message: 'Products fetched',
        data: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          items: rows.map(item => item.toJSON())
        }
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to fetch products', error: err.message });
    }
  },

  // === GET DETAIL ===
  show: async (req, res) => {
    try {
      const { uuid } = req.params;

      const data = await product.findOne({ where: { uuid } });

      if (!data) {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }

      return res.json({
        success: true,
        message: 'Product detail fetched',
        data: data.toJSON()
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to fetch product', error: err.message });
    }
  },

  // === UPDATE ===
  update: async (req, res) => {
    try {
      const { uuid } = req.params;
      const data = await product.findOne({ where: { uuid } });

      if (!data) {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }

      await data.update(req.body);

      return res.json({
        success: true,
        message: 'Product updated successfully',
        data: data.toJSON()
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to update product', error: err.message });
    }
  },

  // === DELETE ===
  destroy: async (req, res) => {
    try {
      const { uuid } = req.params;
      const data = await product.findOne({ where: { uuid } });

      if (!data) {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }

      await data.destroy();

      return res.json({
        success: true,
        message: 'Product deleted',
        data: null
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to delete product', error: err.message });
    }
  }
};
