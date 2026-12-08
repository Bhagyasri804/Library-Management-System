import { api } from '../../services/api';
import { number, dayOffset } from '../data';
export async function load() {
  const records = await api.getStudentBorrowedBooks();
  if (!Array.isArray(records)) throw new Error('Invalid records response');
  return records.map(row => ({...row, daysLeft: row.returnDate ? null : dayOffset(row.dueDate)}));
}
