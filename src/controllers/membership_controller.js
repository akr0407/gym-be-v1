const { memberships, member, membership_type } = require("../models");
const { Op } = require("sequelize");

// Helper function untuk update status otomatis
async function updateMembershipStatus() {
  const today = new Date();

  // expired
  await memberships.update(
    { status: "expired" },
    { where: { end_date: { [Op.lt]: today } } }
  );

  // upcoming
  await memberships.update(
    { status: "upcoming" },
    { where: { start_date: { [Op.gt]: today } } }
  );

  // active
  await memberships.update(
    { status: "active" },
    {
      where: {
        start_date: { [Op.lte]: today },
        end_date: { [Op.gte]: today },
      },
    }
  );
}

module.exports = {
  // GET /memberships/active
  active: async (req, res) => {
    try {
      await updateMembershipStatus();
  
      const today = new Date();
  
      // Ambil semua membership aktif dan upcoming (agar akumulasi jalan)
      const list = await memberships.findAll({
        where: {
          [Op.or]: [
            { status: 'active' },
            { status: 'upcoming' }
          ]
        },
        include: [
          { model: member, as: 'member', attributes: ['uuid', 'name'] },
          { model: membership_type, as: 'type', attributes: ['packet'] }
        ],
        order: [['start_date', 'ASC']]
      });
  
      const grouped = {};
  
      for (const m of list) {
        const key = `${m.member_uuid}-${m.membership_type_uuid}`;
        const start = new Date(m.start_date);
        const end = new Date(m.end_date);
        const duration = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
  
        if (!grouped[key]) {
          grouped[key] = {
            member_name: m.member?.name || null,
            membership_packet: m.type?.packet || null,
            start_date: start,
            end_date: end,
            duration_days: duration,
            status: m.status === 'active' ? 'active' : 'upcoming'
          };
        } else {
          grouped[key].start_date = new Date(
            Math.min(grouped[key].start_date.getTime(), start.getTime())
          );
          grouped[key].end_date = new Date(
            Math.max(grouped[key].end_date.getTime(), end.getTime())
          );
          grouped[key].duration_days += duration;
  
          // Set status jadi 'active' jika salah satu di antaranya aktif
          if (m.status === 'active') grouped[key].status = 'active';
        }
      }
  
      return res.json({
        success: true,
        message: 'List active memberships',
        data: Object.values(grouped)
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
      await updateMembershipStatus();
  
      const { member_uuid } = req.params;
  
      const list = await memberships.findAll({
        where: { member_uuid },
        include: [
          { model: membership_type, as: 'type', attributes: ['packet'] }
        ],
        order: [['start_date', 'ASC']]
      });
  
      const data = list.map(m => {
        const start = new Date(m.start_date);
        const end = new Date(m.end_date);
        const duration = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
  
        return {
          membership_packet: m.type?.packet || null,
          start_date: m.start_date,
          end_date: m.end_date,
          duration_days: duration,
          status: m.status
        };
      });
  
      return res.json({
        success: true,
        message: 'Membership history fetched',
        data
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch history',
        error: err.message
      });
    }
  },
};
