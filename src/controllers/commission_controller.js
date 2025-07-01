const { instructor_commission, instructor, transaction } = require("../models");
const { Op } = require("sequelize");
const {
  approveInstructorCommission,
} = require("../services/approve_commission_service");

async function listCommissions(req, res) {
  try {
    let { page, limit, instructor_uuid, status, item_type } = req.query;

    const where = {};
    if (instructor_uuid) where.instructor_uuid = instructor_uuid;
    if (status) where.status = status;
    if (item_type) where.item_type = item_type;

    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const offset = (pageNum - 1) * limitNum;

    const { count, rows } = await instructor_commission.findAndCountAll({
      where,
      include: [
        { model: instructor, as: "instructor", attributes: ["uuid", "name"] },
        {
          model: transaction,
          as: "transaction",
          attributes: ["uuid", "final_total", "created_at"],
        },
      ],
      order: [["created_at", "DESC"]],
      limit: limitNum,
      offset,
    });

    return res.json({
      success: true,
      message: "Data komisi berhasil diambil",
      data: {
        total: count,
        page: pageNum,
        total_pages: Math.ceil(count / limitNum),
        items: rows.map((r) => r.toJSON()),
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Gagal mengambil data komisi",
      error: err.message,
    });
  }
}

async function listClassCommissions(req, res) {
  try {
    let { page, limit, status, instructor_uuid } = req.query;

    const where = { item_type: "class" };
    if (status) where.status = status;
    if (instructor_uuid) where.instructor_uuid = instructor_uuid;

    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const offset = (pageNum - 1) * limitNum;

    const { count, rows } = await instructor_commission.findAndCountAll({
      where,
      include: [
        {
          model: instructor,
          as: "instructor",
          attributes: ["uuid", "name"],
        },
      ],
      order: [["created_at", "DESC"]],
      offset,
      limit: limitNum,
    });

    return res.json({
      success: true,
      message: "Komisi kelas berhasil diambil",
      data: {
        total: count,
        page: parseInt(req.query.page || 1),
        total_pages: Math.ceil(count / parseInt(req.query.limit || 10)),
        items: rows.map((r) => r.toJSON()),
      },
    });
  } catch (err) {
    return res
      .status(500)
      .json({
        success: false,
        message: "Gagal mengambil komisi kelas",
        error: err.message,
      });
  }
}

async function listMembershipCommissions(req, res) {
  try {
    let { page, limit, status, instructor_uuid } = req.query;

    const where = { item_type: "membership" };
    if (status) where.status = status;
    if (instructor_uuid) where.instructor_uuid = instructor_uuid;

    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const offset = (pageNum - 1) * limitNum;

    const { count, rows } = await instructor_commission.findAndCountAll({
      where,
      include: [
        {
          model: instructor,
          as: "instructor",
          attributes: ["uuid", "name"],
        },
      ],
      order: [["created_at", "DESC"]],
      offset,
      limit: limitNum,
    });

    return res.json({
      success: true,
      message: "Komisi membership berhasil diambil",
      data: {
        total: count,
        page: parseInt(req.query.page || 1),
        total_pages: Math.ceil(count / parseInt(req.query.limit || 10)),
        items: rows.map((r) => r.toJSON()),
      },
    });
  } catch (err) {
    return res
      .status(500)
      .json({
        success: false,
        message: "Gagal mengambil komisi membership",
        error: err.message,
      });
  }
}

async function approveCommission(req, res) {
  try {
    const result = await approveInstructorCommission(req.params.id);
    return res.json({
      success: true,
      message: "Komisi berhasil disetujui",
      data: result.toJSON(),
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
}

async function rejectCommission(req, res) {
  try {
    const commission = await instructor_commission.findByPk(req.params.id);
    if (!commission) {
      return res.status(404).json({
        success: false,
        message: "Data komisi tidak ditemukan",
      });
    }

    commission.status = "rejected";
    commission.notes = req.body.notes || null;
    await commission.save();

    return res.json({
      success: true,
      message: "Komisi berhasil ditolak",
      data: commission.toJSON(),
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
}

module.exports = {
  listCommissions,
  approveCommission,
  rejectCommission,
  listClassCommissions,
  listMembershipCommissions,
};
