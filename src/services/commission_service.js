// services/commission_service.js

const { instructor_commission, instructor, membership_type } = require("../models");
const { v4: uuidv4 } = require("uuid");

async function generateInstructorCommissions(
  transaction,
  transactionItems,
  options = {}
) {
  const commissions = [];

  for (const item of transactionItems) {
    // ✅ Hanya proses item class & membership
    if (!["class", "membership"].includes(item.item_type)) continue;

    // ✅ Lewatkan jika tidak ada instructor_uuid
    if (!item.instructor_uuid) continue;

    const instructorData = await instructor.findOne({
      where: { uuid: item.instructor_uuid },
    });
    if (!instructorData) continue;

    let percentage = 0;
    if (item.item_type === "class") {
      percentage = instructorData.class_commission_percent || 0;
    } else if (item.item_type === "membership") {
      // Ambil data paket membership dari DB
      const pkg = await membership_type.findOne({
        where: { uuid: item.item_uuid },
      });

      if (!pkg || !pkg.is_instructor_included) {
        continue;
      }

      percentage = instructorData?.pt_commission_percent || 0;
    }

    if (percentage <= 0) continue;

    const amount = Math.round((item.subtotal || 0) * (percentage / 100));

    commissions.push({
      instructor_uuid: instructorData.uuid,
      transaction_uuid: transaction.uuid,
      item_type: item.item_type,
      item_name: item.name,
      percentage,
      amount,
      status: "pending",
      notes: null,
    });
  }

  if (commissions.length) {
    await instructor_commission.bulkCreate(commissions, options);
  }

  return commissions;
}

module.exports = {
  generateInstructorCommissions,
};
