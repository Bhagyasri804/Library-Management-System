import { api } from '../../services/api';
import { number, dayOffset } from '../data';
export async function load() {
  const records = await api.getIssuedBooks();
  if (!Array.isArray(records)) throw new Error('Invalid records response');
  return records.map(row => ({...row, daysLeft: dayOffset(row.dueDate), urgency: dayOffset(row.dueDate) === null ? 'Unknown' : dayOffset(row.dueDate) < 0 ? 'Overdue' : dayOffset(row.dueDate) <= 3 ? 'Due soon' : 'On track'}));
}
