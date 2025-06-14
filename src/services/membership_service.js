const { memberships, member } = require("../models");
const { v4: uuidv4 } = require("uuid");

async function processMembershipPurchase({
  memberData,
  pkg,
  trx,
  transaction_uuid,
  activeMembership,
}) {
  const today = new Date();
  let start_date = today;

  if (activeMembership?.end_date) {
    const endDate = new Date(activeMembership.end_date);
    start_date = new Date(endDate.getTime() + 86400000); // +1 hari
  }

  const end_date = new Date(start_date);
  end_date.setDate(end_date.getDate() + pkg.duration - 1);

  const status = start_date > today ? "upcoming" : "active";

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

  await member.update(
    { status },
    {
      where: { uuid: memberData.uuid },
      transaction: trx,
    }
  );

  return { start_date, end_date };
}

module.exports = { processMembershipPurchase };
