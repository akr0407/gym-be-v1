const { sequelize, transaction, finance_record, instructor_commission, memberships, class_access_credit, voucher } = require('../models');
const { v4: uuidv4 } = require('uuid');

/**
 * Memproses refund untuk sebuah transaksi.
 * Semua operasi dibungkus dalam transaksi database untuk memastikan integritas data.
 * @param {string} transaction_uuid - UUID dari transaksi yang akan di-refund.
 * @returns {object} Objek yang menandakan keberhasilan.
 * @throws {Error} Jika transaksi tidak ditemukan, sudah di-refund, atau terjadi error lain.
 */
async function processRefund(transaction_uuid) {
  const t = await sequelize.transaction();
  try {
    // 1. Ambil data transaksi yang akan di-refund
    const trxToRefund = await transaction.findOne({
      where: { uuid: transaction_uuid },
      include: ['items'], // Sertakan item untuk analisis jika diperlukan
      transaction: t
    });

    if (!trxToRefund) {
      throw new Error('Transaksi tidak ditemukan.');
    }
    if (trxToRefund.status === 'refunded') {
      throw new Error('Transaksi ini sudah pernah di-refund.');
    }
    // Anda bisa menambahkan logika lain, misalnya transaksi 'failed' tidak bisa di-refund.

    // 2. Buat catatan keuangan kontra (expense) untuk membalikkan income
    await finance_record.create({
      uuid: uuidv4(),
      type: 'expense',
      category: 'refund',
      description: `Refund untuk transaksi ${trxToRefund.uuid}`,
      amount: trxToRefund.final_total, // Jumlah yang di-refund adalah total akhir
      total: trxToRefund.final_total,
    }, { transaction: t });

    // 3. Batalkan komisi instruktur yang terkait
    await instructor_commission.update(
      { status: 'cancelled', notes: `Transaksi ${trxToRefund.uuid} di-refund.` },
      { where: { transaction_uuid: trxToRefund.uuid }, transaction: t }
    );

    // 4. Tarik kembali hak akses (Membership & Class Credits)
    // PENTING: Logika ini mengasumsikan hak akses belum digunakan.
    // Aplikasi nyata perlu validasi lebih lanjut.
    await memberships.update(
      { status: 'cancelled' },
      { where: { transaction_uuid: trxToRefund.uuid }, transaction: t }
    );

    await class_access_credit.destroy({
      where: { source_transaction: trxToRefund.uuid },
      transaction: t
    });

    // 5. Kembalikan kuota voucher jika digunakan
    if (trxToRefund.voucher_code) {
      const usedVoucher = await voucher.findOne({ where: { code: trxToRefund.voucher_code } });
      if (usedVoucher && usedVoucher.used_count > 0) {
        await usedVoucher.decrement('used_count', { by: 1, transaction: t });
      }
    }
    
    // 6. Update status transaksi utama menjadi 'refunded'
    trxToRefund.status = 'refunded';
    await trxToRefund.save({ transaction: t });

    // Jika semua langkah berhasil, commit transaksi database
    await t.commit();
    
    return { success: true, message: 'Refund berhasil diproses.' };

  } catch (error) {
    // Jika ada satu saja kegagalan, batalkan semua perubahan
    await t.rollback();
    console.error(`[REFUND_SERVICE] Gagal memproses refund untuk transaksi ${transaction_uuid}: ${error.message}`);
    // Lempar kembali error agar bisa ditangkap oleh controller
    throw error;
  }
}

module.exports = { processRefund };