/**
 * Helper to download transaction list as CSV file client-side.
 * 
 * @param {Array} transactions - The list of transaction items to export
 * @param {string} filename - The target download filename (default: expense_report.csv)
 */
export const exportToCSV = (transactions, filename = 'expense_report.csv') => {
  if (!transactions || transactions.length === 0) return;

  const headers = ['Title', 'Amount', 'Type', 'Category', 'Date'];
  
  // Format transactions array into csv-ready strings
  const csvRows = [
    headers.join(','), // Header row
    ...transactions.map((transaction) => {
      const row = [
        transaction.title,
        transaction.amount,
        transaction.type,
        transaction.category,
        transaction.date,
      ];
      
      return row.map((cell) => {
        // Handle values containing commas, double quotes, or new lines
        const cellString = cell !== undefined && cell !== null ? String(cell) : '';
        const escaped = cellString.replace(/"/g, '""');
        if (escaped.includes(',') || escaped.includes('"') || escaped.includes('\n') || escaped.includes('\r')) {
          return `"${escaped}"`;
        }
        return escaped;
      }).join(',');
    }),
  ];

  const csvContent = '\uFEFF' + csvRows.join('\n'); // Add BOM for proper UTF-8 Excel opening
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  
  // Create browser link to download blob file
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
};
