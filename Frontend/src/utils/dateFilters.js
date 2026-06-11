export const DATE_FILTER_RANGES = {
  ALL_TIME: 'all',
  TODAY: 'today',
  THIS_WEEK: 'week',
  THIS_MONTH: 'month',
  LAST_MONTH: 'last_month',
  THIS_YEAR: 'year',
};

/**
 * Filters transactions based on their date field and a pre-defined range.
 * 
 * @param {Array} transactions - List of transaction objects with ISO string date
 * @param {string} range - One of the DATE_FILTER_RANGES values
 * @returns {Array} Filtered list of transactions
 */
export const filterTransactionsByDate = (transactions, range) => {
  if (!transactions || !Array.isArray(transactions)) return [];
  if (!range || range === DATE_FILTER_RANGES.ALL_TIME) return transactions;

  const now = new Date();
  
  // Set time of now to end of day to include items created later today
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  
  // Start of today (00:00:00.000)
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Start of this week (Sunday)
  const startOfThisWeek = new Date(startOfToday);
  startOfThisWeek.setDate(startOfToday.getDate() - startOfToday.getDay());

  // Start of this month
  const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  // Last month start & end
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

  // Start of this year
  const startOfThisYear = new Date(now.getFullYear(), 0, 1);

  return transactions.filter((transaction) => {
    const tDate = new Date(transaction.date);
    
    // If invalid date, keep in list to avoid losing data
    if (isNaN(tDate.getTime())) return true;

    switch (range) {
      case DATE_FILTER_RANGES.TODAY:
        return tDate >= startOfToday && tDate <= endOfToday;
      
      case DATE_FILTER_RANGES.THIS_WEEK:
        return tDate >= startOfThisWeek && tDate <= endOfToday;
      
      case DATE_FILTER_RANGES.THIS_MONTH:
        return tDate >= startOfThisMonth && tDate <= endOfToday;
      
      case DATE_FILTER_RANGES.LAST_MONTH:
        return tDate >= startOfLastMonth && tDate <= endOfLastMonth;
      
      case DATE_FILTER_RANGES.THIS_YEAR:
        return tDate >= startOfThisYear && tDate <= endOfToday;
      
      default:
        return true;
    }
  });
};
