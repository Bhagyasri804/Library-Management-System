import { api } from '../../services/api';
import { number, dayOffset } from '../data';
export async function load() {
  const records = await api.getStudentReservations();
  if (!Array.isArray(records)) throw new Error('Invalid records response');
  const pendingCounts = new Map();
  for (const row of records) {
    const key = String(row.bookIsbn ?? '').replace(/[\s-]/g, '').toUpperCase();
    if (key && row.status === 'PENDING') pendingCounts.set(key, (pendingCounts.get(key) || 0) + 1);
  }
  return records.map(row => {
    const offset = dayOffset(row.reservationDate);
    const age = offset === null || offset > 0 ? null : -offset;
    const pending = row.status === 'PENDING';
    const waitBand = !pending ? 'Not pending' : age === null ? 'Unknown' : age >= 14 ? '14+ days' : age >= 7 ? '7–13 days' : age >= 3 ? '3–6 days' : '0–2 days';
    const requestedMonth = /^\d{4}-\d{2}/.test(row.reservationDate || '') ? row.reservationDate.slice(0, 7) : 'Unknown';
    return { ...row,
      repeatRequest: !pending ? 'Not pending' : !String(row.bookIsbn ?? '').trim() ? 'Unknown' : pendingCounts.get(String(row.bookIsbn).replace(/[\s-]/g, '').toUpperCase()) > 1 ? 'Repeated pending' : 'Single pending',
      requestAgeBand: age === null ? 'Unknown' : age <= 7 ? '0–7 days' : age <= 30 ? '8–30 days' : age <= 90 ? '31–90 days' : 'Over 90 days',
      requestPriority: !pending ? 'Closed' : age === null ? 'Unknown' : age >= 30 ? 'Review' : age >= 14 ? 'Watch' : 'Normal', age, waitBand, requestedMonth, dateState: age === null ? 'Check request date' : 'Valid date' };
  });
}
