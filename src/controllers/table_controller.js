const { table } = require('../models');

module.exports = {
  /**
   * CREATE: Membuat meja baru
   */
  create: async (req, res) => {
    try {
      const { name, status } = req.body;

      if (!name) {
        return res.status(400).json({ success: false, message: "Name is required" });
      }

      // Jika status tidak dikirim, model akan otomatis menggunakan 'defaultValue'
      const newTable = await table.create({ name, status });

      return res.status(201).json({
        success: true,
        message: "Table created successfully",
        data: newTable.toJSON()
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to create table",
        error: err.message
      });
    }
  },

  /**
   * READ (ALL): Menampilkan semua meja
   */
  index: async (req, res) => {
    try {
      const tables = await table.findAll({ order: [['name', 'ASC']] });
      
      return res.json({
        success: true,
        message: "Tables fetched successfully",
        data: tables.map(t => t.toJSON())
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch tables",
        error: err.message
      });
    }
  },

  /**
   * SHOW: Menampilkan satu meja berdasarkan ID
   */
  show: async (req, res) => {
    try {
      const { id } = req.params;
      const tableData = await table.findByPk(id);

      if (!tableData) {
        return res.status(404).json({ success: false, message: "Table not found" });
      }

      return res.json({ success: true, message: "Table fetched successfully", data: tableData.toJSON() });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch table",
        error: err.message
      });
    }
  },

  /**
   * UPDATE: Memperbarui meja berdasarkan ID
   */
  update: async (req, res) => {
    try {
      const { id } = req.params;
      
      const tableData = await table.findByPk(id);
      if (!tableData) {
        return res.status(404).json({ success: false, message: "Table not found" });
      }

      const updateData = {};
      
      if (req.body.name !== undefined) {
        updateData.name = req.body.name;
      }
      if (req.body.status !== undefined) {
        updateData.status = req.body.status;
      }

      if (Object.keys(updateData).length > 0) {
        await tableData.update(updateData);
      }

      return res.json({
        success: true,
        message: "Table updated successfully",
        data: tableData.toJSON()
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to update table",
        error: err.message
      });
    }
  },

  /**
   * DESTROY: Menghapus meja berdasarkan ID
   */
  destroy: async (req, res) => {
    try {
      const { id } = req.params;
      const tableData = await table.findByPk(id);

      if (!tableData) {
        return res.status(404).json({ success: false, message: "Table not found" });
      }

      await tableData.destroy();

      return res.json({ success: true, message: "Table deleted successfully" });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to delete table",
        error: err.message
      });
    }
  }
};