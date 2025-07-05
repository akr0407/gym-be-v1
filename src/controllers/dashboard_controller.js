const DashboardService = require('../services/dashboard_service');

module.exports = {
  getSummary: async (req, res) => {
    try {
      const data = await DashboardService.getCombinedDashboardData();

      // Konversi semua hasil dari instance Sequelize ke JSON bersih
      const response = {
        summary: data.summary,
        weekly_income_chart: data.weekly_income_chart.map(d => d.toJSON()),
        expiring_memberships: data.expiring_memberships.map(d => d.toJSON()),
        recent_transactions: data.recent_transactions.map(d => d.toJSON()),
        membership_distribution: data.membership_distribution.map(d => d.toJSON()),
        top_products: data.top_products.map(d => d.toJSON()),
        top_memberships: data.top_memberships.map(d => d.toJSON()),
        new_members_this_week: data.new_members_this_week.map(d => d.toJSON()),
        system_status: data.system_status,
        staff_performance_today: data.staff_performance_today,
      };
      
      return res.json({
        success: true,
        message: 'Dashboard data fetched successfully',
        data: response
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch dashboard data',
        error: err.message
      });
    }
  }
};