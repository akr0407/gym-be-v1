const { payments } = require("../models");

async function calculateTax(total, discount) {
  const paymentSetting = await payments.findOne({
    order: [["updated_at", "DESC"]],
  });

  const taxPercent = paymentSetting?.is_tax_enable
    ? parseFloat(paymentSetting.tax_service || 0)
    : 0;

  return Math.floor((taxPercent / 100) * (total - discount));
}

module.exports = { calculateTax };
