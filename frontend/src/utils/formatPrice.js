/**
 * Formats a number into a currency string.
 * Ensures the value is treated as a number and defaults to 0.00 if input is invalid.
 */
export const formatPrice = (amount) => {
  const numericValue = typeof amount === 'number' ? amount : parseFloat(amount);
  
  // Guard against NaN values
  const safeValue = isNaN(numericValue) ? 0 : numericValue;
  
  return `$${safeValue.toFixed(2)}`;
};