import { api } from '../../services/api';
import { number, dayOffset } from '../data';
const validIsbn = value => {
  const s = String(value ?? '').replace(/[\s-]/g, '').toUpperCase();
  if (/^\d{9}[\dX]$/.test(s)) {
    return [...s].reduce((total, digit, i) => total + (digit === 'X' ? 10 : Number(digit)) * (10 - i), 0) % 11 === 0;
  }
  if (/^\d{13}$/.test(s)) {
    return [...s].reduce((total, digit, i) => total + Number(digit) * (i % 2 ? 3 : 1), 0) % 10 === 0;
  }
  return false;
};
export async function load() {
  const records = await api.getBooks();
  if (!Array.isArray(records)) throw new Error('Invalid records response');
  const frequencies = new Map();
  for (const row of records) {
    const key = String(row.isbn ?? '').replace(/[\s-]/g, '').toUpperCase();
    if (validIsbn(key)) frequencies.set(key, (frequencies.get(key) || 0) + 1);
  }
  return records.map(row => {
    const total = number(row.totalCopies);
    const available = number(row.availableCopies);
    const issued = number(row.issuedCopies);
    const isbn = String(row.isbn ?? '').replace(/[\s-]/g, '');
    const stockIntegrity = total < 0 || available < 0 || issued < 0 || total !== available + issued ? 'Check counts' : 'Balanced';
    const isbnState = !isbn ? 'Missing' : /^(?:\d{9}[\dXx]|\d{13})$/.test(isbn) ? 'Format valid' : 'Check format';
    return { ...row,
      isbnCollision: !validIsbn(isbn) ? 'Not comparable' : frequencies.get(isbn.toUpperCase()) > 1 ? 'Repeated ISBN' : 'Unique ISBN',
      stockCoverage: total <= 0 ? 'No registered stock' : available <= 0 ? 'No available copies' : available / total < 0.25 ? 'Below 25%' : 'At least 25%',
      isbnChecksum: !isbn ? 'Missing' : validIsbn(isbn) ? 'Valid' : 'Invalid', stockState: available <= 0 ? 'Out of stock' : available <= 2 ? 'Low stock' : 'Available',
      stockIntegrity, isbnState, utilization: total > 0 ? Math.round(100 * issued / total) : null };
  });
}
