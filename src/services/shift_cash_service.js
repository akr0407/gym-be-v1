const { sequelize, shift_cash } = require("../models");
const { getSystemSetting } = require("./setting_service");

/**
 * Membuka shift kasir baru.
 * @param {number} opening_balance - Saldo awal yang diinput.
 * @param {string} user_uuid - UUID dari user yang membuka shift.
 * @returns {object} Data shift yang baru dibuat.
 */
async function openCashShift(opening_balance, user_uuid) {
  const setting = await getSystemSetting();
  if (!setting.enable_shift_cash) {
    throw new Error("Fitur shift kasir dinonaktifkan");
  }

  const activeShift = await shift_cash.findOne({ where: { status: "open" } });
  if (activeShift) {
    throw new Error("Shift masih terbuka. Tutup shift sebelumnya terlebih dahulu.");
  }

  const newShift = await shift_cash.create({
    opened_at: new Date(),
    opening_balance,
    status: "open",
    opened_by: user_uuid,
  });

  return newShift;
}

/**
 * Menutup shift kasir yang sedang aktif.
 * @param {number} closing_balance - Saldo akhir yang diinput.
 * @param {string} user_uuid - UUID dari user yang menutup shift.
 * @returns {object} Data shift yang telah ditutup.
 */
async function closeCashShift(closing_balance, user_uuid) {
  const activeShift = await shift_cash.findOne({ where: { status: "open" } });
  if (!activeShift) {
    throw new Error("Tidak ada shift kasir yang sedang terbuka.");
  }

  activeShift.closed_at = new Date();
  activeShift.closing_balance = closing_balance;
  activeShift.status = "closed";
  activeShift.closed_by = user_uuid;

  await activeShift.save();
  return activeShift;
}

module.exports = {
  openCashShift,
  closeCashShift,
};