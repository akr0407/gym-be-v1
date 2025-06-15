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

function computeTotalFromItems(items) {
  return items.reduce((sum, item) => {
    const quantity = item.quantity || item.qty || 1;
    const price = item.price || 0;

    const customAdd = Array.isArray(item.customizations)
      ? item.customizations.reduce((acc, cur) => {
          const match = cur.match(/\+\d+/);
          return acc + (match ? parseInt(match[0].slice(1)) : 0);
        }, 0)
      : 0;

    return sum + (price + customAdd) * quantity;
  }, 0);
}

function validateFrontendTotal(items, totalFromFrontend) {
  const computedTotal = computeTotalFromItems(items);
  const isValid = computedTotal === totalFromFrontend;

  return {
    isValid,
    computedTotal,
    errorMessage: isValid
      ? null
      : `Total mismatch: frontend sent ${totalFromFrontend}, actual is ${computedTotal}`,
  };
}

module.exports = {
  calculateTax,
  computeTotalFromItems,
  validateFrontendTotal,
};
