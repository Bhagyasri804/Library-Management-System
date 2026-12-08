import { api } from '../../services/api';
import { number, dayOffset } from '../data';
export async function load() {
  const records = await api.getUsers();
  if (!Array.isArray(records)) throw new Error('Invalid records response');
  return records.map(row => ({...row, accountState: row.active ? 'Active' : 'Inactive'}));
}
