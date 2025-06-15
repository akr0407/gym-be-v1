const { Op } = require("sequelize");
const { voucher } = require("../models");

async function validateVoucher(code, total, isGuest) {
  const now = new Date();

  const voucherData = await voucher.findOne({
    where: {
      code,
      status: "active",
      valid_from: { [Op.lte]: now },
      valid_until: { [Op.gte]: now },
    },
  });

  if (!voucherData) throw new Error("Invalid or expired voucher");

  if (voucherData.max_uses && voucherData.used_count >= voucherData.max_uses) {
    throw new Error("Voucher usage limit reached");
  }

  // Allow all users to use the voucher if it's not restricted
  // if ((voucherData.target === "member" && isGuest) ||
  //     (voucherData.target === "guest" && !isGuest)) {
  //   throw new Error(`Voucher hanya untuk ${voucherData.target}`);
  // }

  if (voucherData.min_transaction && total < voucherData.min_transaction) {
    throw new Error(`Minimum transaction Rp${voucherData.min_transaction} required`);
  }

  const discount = voucherData.type === "percent"
    ? Math.floor((voucherData.value / 100) * total)
    : voucherData.value;

  return { code: voucherData.code, discount, voucherData };
}

module.exports = { validateVoucher };
