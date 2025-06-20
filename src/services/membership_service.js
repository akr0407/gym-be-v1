const { memberships, member } = require("../models");
const { v4: uuidv4 } = require("uuid");

async function processMembershipPurchase({
  memberData,
  pkg,
  trx,
  transaction_uuid,
  activeMembership,
  startDateOverride,
}) {
  const today = new Date();
  let start_date = startDateOverride || today;

  if (!startDateOverride) {
    if (!activeMembership) {
      activeMembership = await memberships.findOne({
        where: {
          member_uuid: memberData.uuid,
          end_date: { [Op.gte]: today },
        },
        order: [["end_date", "DESC"]],
        transaction: trx,
      });
    }

    if (activeMembership?.end_date) {
      const endDate = new Date(activeMembership.end_date);
      start_date = new Date(endDate.getTime() + 86400000);
    }
  }

  const end_date = new Date(start_date);
  end_date.setDate(end_date.getDate() + pkg.duration - 1);

  const onlyDate = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

  const status = onlyDate(start_date) > onlyDate(today) ? "upcoming" : "active";

  console.log(`[DEBUG] insert membership status: ${status}`);
  console.log("[DEBUG] Creating new membership...");
  await memberships.create(
    {
      uuid: uuidv4(),
      member_uuid: memberData.uuid,
      membership_type_uuid: pkg.uuid,
      transaction_uuid,
      start_date,
      end_date,
      status,
    },
    { transaction: trx }
  );
  console.log("[DEBUG] Membership created");

  if (memberData.status !== "active") {
  console.log("[DEBUG] updating status to active...", memberData.uuid);

  await member.update(
    { status: "active", updated_at: new Date() },
    { where: { uuid: memberData.uuid }, transaction: trx }
  );
} else {
  console.log("[DEBUG] status sudah active, skip update");
}

  console.log("[DEBUG] Member updated");

  return { start_date, end_date };
}

module.exports = { processMembershipPurchase };
