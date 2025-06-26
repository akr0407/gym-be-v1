// services/approve_commission_service.js

const { instructor_commission, finance_record } = require('../models');
const { v4: uuidv4 } = require('uuid');

async function approveInstructorCommission(id, options = {}) {
  const commission = await instructor_commission.findByPk(id);
  if (!commission) throw new Error('Data komisi tidak ditemukan');
  if (commission.status === 'approved') return commission;

  commission.status = 'approved';
  await commission.save(options);

  await finance_record.create({
    uuid: uuidv4(),
    type: 'expense',
    category: 'commission',
    description: `Komisi instruktur (${commission.item_type}) - ${commission.item_name}`,
    amount: commission.amount,
    tax: 0,
    discount: 0,
    total: commission.amount,
    attachment: null,
    created_at: new Date(),
    updated_at: new Date()
  }, options);

  return commission;
}

module.exports = {
  approveInstructorCommission
};
