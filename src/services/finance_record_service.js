const { finance_record } = require('../models');
const { v4: uuidv4 } = require('uuid');

/**
 * Catat per-item income ke finance_records, dengan proporsi pajak/diskon dari transaksi
 * @param {Array} items - transactionItems
 * @param {object} trx - transaksi utama
 * @param {object} customer - data customer
 * @param {object} options - sequelize options
 */
async function recordIncomesFromPOS(items, trx, customer, options = {}) {
  if (!Array.isArray(items) || !trx) return;

  const buyerName = customer?.name || 'Tanpa Nama';
  const totalSubtotal = items.reduce((sum, i) => sum + i.subtotal, 0) || 1;

  const records = items.map((item) => {
    const ratio = item.subtotal / totalSubtotal;

    const tax = Math.round(ratio * trx.tax_amount);
    const discount = Math.round(ratio * trx.discount);
    const total = item.subtotal + tax - discount;

    return {
      uuid: uuidv4(),
      type: 'income',
      category: item.item_type,
      description: `Penjualan ${item.item_type} - ${item.name} - ${buyerName}`,
      amount: item.subtotal,
      tax,
      discount,
      total,
      attachment: null,
      created_at: new Date(),
      updated_at: new Date()
    };
  });

  await finance_record.bulkCreate(records, options);
}

module.exports = {
  recordIncomesFromPOS
};
