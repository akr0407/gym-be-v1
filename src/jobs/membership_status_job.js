const cron = require("node-cron");
const { memberships, member } = require("../models");
const { Op } = require("sequelize");

function runMembershipStatusJob() {
  cron.schedule("0 6 * * *", async () => {
    console.log("[CRON] ⏰ Running membership status updater (06:00)");

    const today = new Date();
    today.setHours(0, 0, 0, 0); // normalize ke jam 00:00:00

    // === 1. Upcoming → Active
    const upcomingToActivate = await memberships.findAll({
      where: {
        status: "upcoming",
        start_date: { [Op.lte]: today },
      },
    });

    console.log(`[CRON] 🔄 ${upcomingToActivate.length} membership(s) to activate`);

    for (const m of upcomingToActivate) {
      await m.update({ status: "active" });

      // Update status member ke active
      await member.update(
        { status: "active" },
        { where: { uuid: m.member_uuid } }
      );

      console.log(`[CRON] ✅ Activated membership: ${m.member_uuid}`);
    }

    // === 2. Active → Expired
    const expiredTargets = await memberships.findAll({
      where: {
        status: "active",
        end_date: { [Op.lt]: today },
      },
    });

    console.log(`[CRON] 🔒 ${expiredTargets.length} membership(s) to expire`);

    for (const m of expiredTargets) {
      await m.update({ status: "expired" });

      // Cek apakah masih punya keanggotaan aktif
      const stillActive = await memberships.count({
        where: {
          member_uuid: m.member_uuid,
          status: "active",
        },
      });

      if (stillActive === 0) {
        await member.update(
          { status: "expired" },
          { where: { uuid: m.member_uuid } }
        );
        console.log(`[CRON] ❌ Expired member: ${m.member_uuid}`);
      } else {
        console.log(`[CRON] ⚠️ Member ${m.member_uuid} still has active membership`);
      }
    }

    console.log("[CRON] ✅ Membership status update completed");
  });
}

module.exports = runMembershipStatusJob;
