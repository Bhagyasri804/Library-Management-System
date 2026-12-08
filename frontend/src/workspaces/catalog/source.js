import { api } from '../../services/api';
import { number, dayOffset } from '../data';
export async function load() {
  const records = await api.getBooks();
  if (!Array.isArray(records)) throw new Error('Invalid records response');
  return records.map(row => {
    const total = number(row.totalCopies);
    const available = number(row.availableCopies);
    const issued = number(row.issuedCopies);
    const isbn = String(row.isbn ?? '').replace(/[\s-]/g, '');
    const stockIntegrity = total < 0 || available < 0 || issued < 0 || total !== available + issued ? 'Check counts' : 'Balanced';
    const isbnState = !isbn ? 'Missing' : /^(?:\d{9}[\dXx]|\d{13})$/.test(isbn) ? 'Format valid' : 'Check format';
    return { ...row, stockState: available <= 0 ? 'Out of stock' : available <= 2 ? 'Low stock' : 'Available',
      stockIntegrity, isbnState, utilization: total > 0 ? Math.round(100 * issued / total) : null };
  });
}
