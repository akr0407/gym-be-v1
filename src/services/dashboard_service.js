const {
  sequelize,
  member,
  instructor,
  transaction,
  attendance,
  memberships,
  printer,
  user,
  shift_cash,
  transaction_item,
  customer,
} = require("../models");
const { Op } = require("sequelize");

// Helper untuk rentang tanggal
const today = new Date();
const startOfToday = new Date(new Date().setHours(0, 0, 0, 0));
const endOfToday = new Date(new Date().setHours(23, 59, 59, 999));
const startOfWeek = new Date(
  new Date().setDate(new Date().getDate() - new Date().getDay())
);
const sevenDaysAgo = new Date(new Date() - 7 * 24 * 60 * 60 * 1000);

// --- KUMPULAN FUNGSI PENGAMBIL DATA ---

// Ringkasan Atas
async function getTopCardSummary() {
  const [activeMembers, totalInstructors, todaysRevenue, todaysAttendance] =
    await Promise.all([
      member.count({ where: { status: "active" } }),
      instructor.count(),
      transaction.sum("final_total", {
        where: {
          created_at: { [Op.between]: [startOfToday, endOfToday] },
          status: "completed",
        },
      }),
      attendance.count({
        where: { checkin_time: { [Op.between]: [startOfToday, endOfToday] } },
      }),
    ]);
  return {
    active_members: activeMembers || 0,
    total_instructors: totalInstructors || 0,
    todays_revenue: todaysRevenue || 0,
    todays_attendance: todaysAttendance || 0,
  };
}

// Grafik Pendapatan Mingguan
async function getWeeklyIncomeChart() {
  return transaction.findAll({
    attributes: [
      [sequelize.fn("DATE", sequelize.col("created_at")), "date"],
      [sequelize.fn("SUM", sequelize.col("final_total")), "total"],
    ],
    where: { created_at: { [Op.gte]: sevenDaysAgo }, status: "completed" },
    group: [sequelize.fn("DATE", sequelize.col("created_at"))],
    order: [[sequelize.fn("DATE", sequelize.col("created_at")), "ASC"]],
  });
}

// Membership Akan Habis
async function getExpiringMemberships() {
  const nextSevenDays = new Date(new Date().setDate(today.getDate() + 7));
  return memberships.findAll({
    where: {
      end_date: { [Op.between]: [today, nextSevenDays] },
      status: "active",
    },
    include: [{ model: member, as: "member", attributes: ["uuid", "name"] }],
    order: [["end_date", "ASC"]],
    limit: 5,
  });
}

// Transaksi Terbaru
async function getRecentTransactions() {
  return transaction.findAll({
    limit: 5,
    order: [["created_at", "DESC"]],
    include: [{ model: customer, as: "customer", attributes: ["name"] }],
  });
}

// Distribusi Status Membership (Pie Chart)
async function getMembershipStatusDistribution() {
  return member.findAll({
    group: ["status"],
    attributes: ["status", [sequelize.fn("COUNT", "status"), "count"]],
  });
}

// Top Produk & Membership Terlaris
async function getTopSoldItems(itemType, limit = 3) {
  return transaction_item.findAll({
    attributes: [
      "name",
      [sequelize.fn("SUM", sequelize.col("quantity")), "total_sold"],
    ],
    where: { item_type: itemType },
    group: ["name"],
    order: [[sequelize.col("total_sold"), "DESC"]],
    limit,
  });
}

// Member Baru Minggu Ini
async function getNewMembersThisWeek() {
  return member.findAll({
    where: { created_at: { [Op.gte]: startOfWeek } },
    order: [["created_at", "ASC"]],
    limit: 5,
  });
}

// Status Sistem & Notifikasi
// async function getSystemAndNotificationStatus() {
//   const [printerStatus, membersExpiredToday] = await Promise.all([
//     printer.findOne({ order: [['updated_at', 'DESC']] }),
//     memberships.count({ where: { end_date: { [Op.between]: [startOfToday, endOfToday] } } })
//   ]);
//   return {
//     printer_status: printerStatus ? 'online' : 'offline',
//     node_agent_status: printerStatus?.url_print_agent ? 'connected' : 'disconnected',
//     members_expired_today: membersExpiredToday || 0,
//   };
// }

async function getStaffPerformanceToday() {
  // Helper untuk rentang waktu hari ini
  const startOfToday = new Date(new Date().setHours(0, 0, 0, 0));
  const endOfToday = new Date(new Date().setHours(23, 59, 59, 999));

  // 1. Ambil semua shift yang dibuka hari ini beserta data user-nya
  const shifts = await shift_cash.findAll({
    where: { opened_at: { [Op.between]: [startOfToday, endOfToday] } },
    include: [{ model: user, as: "opener", attributes: ["email"] }],
  });

  const performance = [];
  for (const shift of shifts) {
    // 2. Untuk setiap shift, hitung total transaksi yang terjadi dalam rentang waktunya
    const trxData = await transaction.findOne({
      attributes: [
        [sequelize.fn("COUNT", sequelize.col("uuid")), "transaction_count"],
        [sequelize.fn("SUM", sequelize.col("final_total")), "total_sales"],
      ],
      where: {
        created_at: {
          [Op.between]: [shift.opened_at, shift.closed_at || new Date()],
        },
        status: "completed", // Hanya hitung transaksi yang selesai
      },
    });

    // 3. Gabungkan data user dari shift dengan data agregat transaksi
    performance.push({
      staff_name: shift.opener?.email || "Unknown",
      login_time: shift.opened_at,
      transaction_count:
        parseInt(trxData.getDataValue("transaction_count")) || 0,
      total_sales: parseInt(trxData.getDataValue("total_sales")) || 0,
    });
  }
  return performance;
}

// --- FUNGSI UTAMA YANG MENGGABUNGKAN SEMUANYA ---
async function getCombinedDashboardData() {
  const [
    summary,
    weeklyIncome,
    expiring,
    recent,
    membershipDistribution,
    topProducts,
    topMemberships,
    newMembers,
    staffPerformance,
  ] = await Promise.all([
    getTopCardSummary(),
    getWeeklyIncomeChart(),
    getExpiringMemberships(),
    getRecentTransactions(),
    getMembershipStatusDistribution(),
    getTopSoldItems("product", 3),
    getTopSoldItems("membership", 3),
    getNewMembersThisWeek(),
    getStaffPerformanceToday(),
  ]);

  return {
    summary,
    weekly_income_chart: weeklyIncome,
    expiring_memberships: expiring,
    recent_transactions: recent,
    membership_distribution: membershipDistribution,
    top_products: topProducts,
    top_memberships: topMemberships,
    new_members_this_week: newMembers,
    staff_performance_today: staffPerformance,
  };
}

module.exports = { getCombinedDashboardData };
