const { Op, sequelize, transaction, finance_record, instructor_commission, memberships, class_access_credit, voucher } = require('../models');
const { formatInTimeZone } = require('date-fns-tz');
const { v4: uuidv4 } = require('uuid');

async function processRefund(transaction_uuid) {
  
  // --- FASE 1: HANYA VALIDASI DASAR ---
  const trxToRefund = await transaction.findOne({ where: { uuid: transaction_uuid } });

  if (!trxToRefund) {
    throw new Error('Transaksi tidak ditemukan.');
  }
  if (trxToRefund.status === 'refunded') {
    throw new Error('Transaksi ini sudah pernah di-refund.');
  }
  // Blok validasi pengecekan penggunaan kelas dan membership telah dihapus sesuai permintaan.

  // --- FASE 2: EKSEKUSI PENULISAN ---
  const t = await sequelize.transaction();
  try {
    const witaTimeZone = 'Asia/Makassar';
    const utcDate = trxToRefund.created_at;
    const formattedDate = formatInTimeZone(utcDate, witaTimeZone, 'yyyy-MM-dd HH:mm:ss');

    // Proses tulis ke DB berjalan seperti biasa
    await finance_record.create({
      uuid: uuidv4(),
      type: 'expense',      // <-- Pastikan baris ini ada dan memiliki nilai
      category: 'refund',     // <-- Pastikan baris ini ada dan memiliki nilai
      description: `Refund untuk transaksi pada ${formattedDate}`,
      amount: trxToRefund.final_total,
      total: trxToRefund.final_total,
    }, { transaction: t });

    await instructor_commission.update(
      { status: 'cancelled', notes: `Transaksi pada ${formattedDate} di-refund.` },
      { where: { transaction_uuid }, transaction: t }
    );

    await memberships.update(
      { status: 'cancelled' },
      { where: { transaction_uuid }, transaction: t }
    );

    await class_access_credit.destroy({
      where: { source_transaction: transaction_uuid },
      transaction: t
    });

    if (trxToRefund.voucher_code) {
      const usedVoucher = await voucher.findOne({ where: { code: trxToRefund.voucher_code }, transaction: t });
      if (usedVoucher && usedVoucher.used_count > 0) {
        await usedVoucher.decrement('used_count', { by: 1, transaction: t });
      }
    }
    
    await transaction.update(
      { status: 'refunded' },
      { where: { uuid: transaction_uuid }, transaction: t }
    );

    await t.commit();
    
    return { success: true, message: 'Refund berhasil diproses.' };

  } catch (error) {
    await t.rollback();
    console.error(`[REFUND_SERVICE] Gagal memproses refund pada ${formattedDate} -${error.message}`);
    throw error;
  }
}

module.exports = { processRefund };