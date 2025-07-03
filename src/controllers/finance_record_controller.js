const { finance_record } = require("../models");
const { Op } = require("sequelize");
const { getSystemSetting } = require("../services/setting_service");

const calculateTotal = ({ amount, tax = 0, discount = 0 }) =>
  parseInt(amount) + parseInt(tax) - parseInt(discount);

function paginate({ page = 1, limit = 10 }) {
  const p = parseInt(page);
  const l = parseInt(limit);
  return {
    offset: (p - 1) * l,
    limit: l,
  };
}

module.exports = {
  async index(req, res) {
    try {
      const data = await finance_record.findAll({
        order: [["created_at", "DESC"]],
      });
      res.json({
        success: true,
        message: "List finance records",
        data: data.map((item) => item.toJSON()),
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  async createIncome(req, res) {
    try {
      const { category, description, amount, tax, discount, total } = req.body;
      const data = await finance_record.create({
        type: "income",
        category,
        description,
        amount,
        tax,
        discount,
        total,
        attachment: null,
      });
      res.json({
        success: true,
        message: "Income record created",
        data: data.toJSON(),
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  async createExpense(req, res) {
    try {
      const { category, description, amount, attachment } = req.body;
      const setting = await getSystemSetting();
      const approval_status = setting.enable_approval_expense
        ? "pending"
        : "approved";

      const data = await finance_record.create({
        type: "expense",
        category,
        description,
        amount,
        tax: 0,
        discount: 0,
        total: parseInt(amount),
        attachment: attachment || null,
        approval_status,
      });
      res.json({
        success: true,
        message: "Expense record created",
        data: data.toJSON(),
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  async listIncome(req, res) {
    try {
      const { page, limit } = req.query;
      const { offset, limit: lmt } = paginate({ page, limit });

      const { rows, count } = await finance_record.findAndCountAll({
        where: { type: "income" },
        offset,
        limit: lmt,
        order: [["created_at", "DESC"]],
      });

      res.json({
        success: true,
        message: "List income records",
        data: {
          total: count,
          page: parseInt(page || 1),
          limit: lmt,
          records: rows.map((item) => item.toJSON()),
        },
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  async listExpense(req, res) {
    try {
      const { page, limit } = req.query;
      const { offset, limit: lmt } = paginate({ page, limit });

      const { rows, count } = await finance_record.findAndCountAll({
        where: { type: "expense" },
        offset,
        limit: lmt,
        order: [["created_at", "DESC"]],
      });

      res.json({
        success: true,
        message: "List expense records",
        data: {
          total: count,
          page: parseInt(page || 1),
          limit: lmt,
          records: rows.map((item) => item.toJSON()),
        },
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  async dailyIncomesSummary(req, res) {
    try {
      let date = req.query.date;
      if (!date) {
        const now = new Date();
        date = now.toISOString().split("T")[0];
      }

      const start = new Date(`${date} 00:00:00`);
      const end = new Date(`${date} 23:59:59`);

      const records = await finance_record.findAll({
        where: {
          type: "income",
          created_at: {
            [Op.between]: [start, end],
          },
        },
        order: [["created_at", "DESC"]],
      });

      const total_income = records.reduce((sum, r) => sum + (r.total || 0), 0);

      res.json({
        success: true,
        message: `Income summary for ${date}`,
        data: {
          date,
          total_income,
          records: records.map((item) => item.toJSON()),
        },
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  async dailyExpensesSummary(req, res) {
    try {
      let date = req.query.date;
      if (!date) {
        const now = new Date();
        date = now.toISOString().split("T")[0];
      }

      const start = new Date(`${date} 00:00:00`);
      const end = new Date(`${date} 23:59:59`);

      const records = await finance_record.findAll({
        where: {
          type: "expense",
          created_at: {
            [Op.between]: [start, end],
          },
        },
        order: [["created_at", "DESC"]],
      });

      const total_expense = records.reduce((sum, r) => sum + (r.total || 0), 0);

      res.json({
        success: true,
        message: `Expense summary for ${date}`,
        data: {
          date,
          total_expense,
          records: records.map((item) => item.toJSON()),
        },
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  async approveExpense(req, res) {
    try {
      const setting = await getSystemSetting();
      if (!setting.enable_approval_expense) {
        return res.status(403).json({
          success: false,
          message: "Fitur approval expense dinonaktifkan",
        });
      }

      const { uuid } = req.params;
      const record = await finance_record.findOne({
        where: { uuid, type: "expense" },
      });

      if (!record) {
        return res
          .status(404)
          .json({ success: false, message: "Expense not found" });
      }

      record.approval_status = "approved";
      await record.save();

      res.json({
        success: true,
        message: "Expense approved",
        data: record.toJSON(),
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  async rejectExpense(req, res) {
    try {
      const setting = await getSystemSetting();
      if (!setting.enable_approval_expense) {
        return res.status(403).json({
          success: false,
          message: "Fitur approval expense dinonaktifkan",
        });
      }

      const { uuid } = req.params;
      const record = await finance_record.findOne({
        where: { uuid, type: "expense" },
      });

      if (!record) {
        return res
          .status(404)
          .json({ success: false, message: "Expense not found" });
      }

      record.approval_status = "rejected";
      await record.save();

      res.json({
        success: true,
        message: "Expense rejected",
        data: record.toJSON(),
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },
};
