/**
 * Formats a numeric value into Indian Rupee (INR) currency format.
 * Example: 150000 -> ₹1,50,000
 * 
 * @param {number} amount - The numeric amount to format
 * @returns {string} The formatted currency string
 */
export const formatCurrency = (amount) => {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return '₹0';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};
