const { memberships, member, membership_type } = require('../models');
const { Op } = require('sequelize');

// Helper function untuk update status otomatis
async function updateMembershipStatus() {
  const today = new Date();

  // expired
  await memberships.update(
    { status: 'expired' },
    { where: { end_date: { [Op.lt]: today } } }
  );

  // upcoming
  await memberships.update(
    { status: 'upcoming' },
    { where: { start_date: { [Op.gt]: today } } }
  );

  // active
  await memberships.update(
    { status: 'active' },
    {
      where: {
        start_date: { [Op.lte]: today },
        end_date: { [Op.gte]: today }
      }
    }
  );
}

module.exports = {
  // GET /memberships/active
  active: async (req, res) => {
    try {
      await updateMembershipStatus(); // ← update otomatis

      const today = new Date();

      const list = await memberships.findAll({
        where: {
          status: 'active',
          start_date: { [Op.lte]: today },
          end_date: { [Op.gte]: today }
        },
        include: [
          { model: member, as: 'member' },
          { model: membership_type, as: 'type' }
        ],
        order: [['end_date', 'ASC']]
      });

      return res.json({
        success: true,
        message: 'List active memberships',
        data: list
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch active memberships',
        error: err.message
      });
    }
  },

// GET /memberships/history/:member_uuid
history: async (req, res) => {
    try {
      await updateMembershipStatus(); // ← update otomatis
  
      const { member_uuid } = req.params;
      const today = new Date();
  
      const list = await memberships.findAll({
        where: { member_uuid },
        include: [
          { model: membership_type, as: 'type' }
        ],
        order: [['start_date', 'DESC']]
      });
  
      let total_remaining_days = 0;
  
      for (const m of list) {
        const end = new Date(m.end_date);
        const start = new Date(m.start_date);
        if ((m.status === 'active' || m.status === 'upcoming') && end >= today) {
          const effectiveStart = m.status === 'upcoming' && start > today ? start : today;
          // const days = Math.ceil((end - effectiveStart) / (1000 * 60 * 60 * 24));
          //sesuai hari tanpa 00:00:00
          const days = Math.ceil((end - effectiveStart) / (1000 * 60 * 60 * 24)) + 1;
          total_remaining_days += days;
        }
      }      
  
      return res.json({
        success: true,
        message: 'Membership history fetched',
        data: {
          items: list,
          total_remaining_days
        }
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch membership history',
        error: err.message
      });
    }
  }  
};
