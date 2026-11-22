/**
 * Calculates the total order amount based on items, prices, and extra options.
 * @param {Array} items - Array of items containing { price, quantity }
 * @param {number} shippingFee - Optional flat shipping or delivery fee
 * @returns {number} - Grand total rounded to 2 decimal places
 */
const calculateTotal = (items = [], shippingFee = 0) => {
  if (!items || items.length === 0) return 0;

  const subtotal = items.reduce((acc, item) => {
    const price = Number(item.price) || 0;
    const quantity = Number(item.quantity) || 1;
    return acc + price * quantity;
  }, 0);

  // Add shipping fee and round clean to 2 decimal points
  return Math.round((subtotal + shippingFee) * 100) / 100;
};

export default calculateTotal;