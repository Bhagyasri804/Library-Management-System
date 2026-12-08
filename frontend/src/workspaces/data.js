export const number = value => Number.isFinite(Number(value)) ? Number(value) : 0;
export const text = value => String(value ?? '');
export const sum = (rows, key) => rows.reduce((total, row) => total + number(row[key]), 0);
export const count = (rows, predicate) => rows.filter(predicate).length;
export const unique = (rows, key) => [...new Set(rows.map(row => text(row[key])).filter(Boolean))].sort();
export const dayOffset = date => {
  if (!date || !/^\d{4}-\d{2}-\d{2}/.test(date)) return null;
  const today = new Date();
  const [year, month, day] = date.slice(0, 10).split('-').map(Number);
  const target = new Date(Date.UTC(year, month - 1, day));
  if (target.getUTCMonth() !== month - 1 || target.getUTCDate() !== day) return null;
  return Math.round((target.getTime() - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 86400000);
};
export const compare = (a, b) => {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return text(a).localeCompare(text(b), undefined, { numeric: true, sensitivity: 'base' });
};
export function exportCsv(filename, columns, rows) {
  const escape = value => {
    let safe = text(value);
    if (/^[\s]*[=+@-]/.test(safe) && typeof value !== 'number') safe = "'" + safe;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const csv = [columns.map(column => escape(column.label)), ...rows.map(row => columns.map(column => escape(row[column.key])))].map(row => row.join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename + '.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
