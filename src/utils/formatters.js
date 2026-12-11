/**
 * Format a numeric value in Indian Rupee (INR) with Indian numbering system (lakhs/crores).
 */
export function formatINR(amount, { showDecimals = false, compact = false } = {}) {
  const num = Number(amount) || 0;
  if (compact) {
    const abs = Math.abs(num);
    const sign = num < 0 ? '-' : '';
    if (abs >= 10000000) return `${sign}₹${(abs / 10000000).toFixed(2)}Cr`;
    if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(1)}L`;
    if (abs >= 1000) return `${sign}₹${(abs / 1000).toFixed(1)}K`;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(num);
}

/**
 * Format YYYY-MM-DD into a clean readable date like "09 Dec 2026".
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Format YYYY-MM into "December 2026" or short "Dec 2026".
 */
export function formatMonthLabel(monthKey, short = false) {
  if (!monthKey || monthKey === 'all') return 'All Time';
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, 1);
  return dt.toLocaleDateString('en-IN', {
    month: short ? 'short' : 'long',
    year: 'numeric',
  });
}

/**
 * Extract YYYY-MM from YYYY-MM-DD.
 */
export function getMonthKey(dateStr) {
  return dateStr ? dateStr.slice(0, 7) : '';
}

/**
 * Get previous YYYY-MM relative to a given YYYY-MM.
 */
export function getPreviousMonthKey(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(y, m - 2, 1);
  const yr = dt.getFullYear();
  const mo = String(dt.getMonth() + 1).padStart(2, '0');
  return `${yr}-${mo}`;
}

/**
 * Export an array of objects to a downloadable CSV file.
 */
export function downloadCSV(filename, rows) {
  if (!rows || rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escapeCell = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [
    headers.join(','),
    ...rows.map((row) => headers.map((h) => escapeCell(row[h])).join(',')),
  ].join('\n');

  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
