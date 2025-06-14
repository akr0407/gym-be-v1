function calculateSubtotal(item) {
  let subtotal = item.price * item.quantity;

  if (Array.isArray(item.customizations)) {
    for (const label of item.customizations) {
      const match = label.match(/\+\d+/);
      if (match) subtotal += parseInt(match[0].slice(1));
    }
  }

  return subtotal;
}

module.exports = { calculateSubtotal };
