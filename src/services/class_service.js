const { class_access_credit, class_booking, class_session, class_package } = require('../models');
const { Op, Sequelize } = require('sequelize');
const { v4: uuidv4 } = require('uuid');

async function attendClass({ class_session_id, buyer_uuid }) {
  const session = await class_session.findByPk(class_session_id);
  if (!session) {
    throw new Error('Sesi kelas tidak ditemukan');
  }

  const classTemplateId = session.class_template_id;

  const credit = await class_access_credit.findOne({
    where: {
      buyer_uuid,
      valid_until: { [Op.gte]: session.schedule_date },
      remaining_sessions: { [Op.gt]: 0 },
    },
    include: {
      model: class_package,
      as: 'package',
      where: {
        class_template_id: classTemplateId,
      },
    },
    order: [['valid_until', 'ASC']],
  });

  if (!credit) {
    throw new Error('Hak akses kelas tidak tersedia atau telah habis');
  }

  const booking = await class_booking.create({
    class_session_id,
    buyer_uuid,
    class_access_id: credit.id,
    status: 'attended',
  });

  credit.remaining_sessions -= 1;
  await credit.save();

  return booking;
}

async function processClassPurchase({ buyer_uuid, pkg, trx, transaction_uuid }) {
  const today = new Date();
  const valid_until = new Date(today.getTime() + (pkg.valid_days || 0) * 86400000);

  console.log("[DEBUG] Creating class_access_credit...", pkg);
  await class_access_credit.create(
    {
      id: undefined,
      buyer_uuid,
      class_package_id: pkg.id,
      remaining_sessions: pkg.total_sessions,
      valid_until,
      source_transaction: transaction_uuid,
    },
    { transaction: trx }
  );
  console.log("[DEBUG] class_access_credit created");

  return { valid_until, remaining_sessions: pkg.total_sessions };
}


module.exports = {
  attendClass,
  processClassPurchase,
};
