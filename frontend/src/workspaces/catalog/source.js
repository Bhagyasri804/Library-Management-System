import { api } from '../../services/api';
import { number, dayOffset } from '../data';
export async function load() {
  const records = await api.getBooks();
  if (!Array.isArray(records)) throw new Error('Invalid records response');
  return records.map(row => ({...row, stockState: number(row.availableCopies) <= 0 ? 'Out of stock' : number(row.availableCopies) <= 2 ? 'Low stock' : 'Available'}));
}
