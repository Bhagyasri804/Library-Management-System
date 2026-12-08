import { api } from '../../services/api';
import { number, dayOffset } from '../data';
export async function load() {
  const records = await api.getUsers();
  if (!Array.isArray(records)) throw new Error('Invalid records response');
  const emails = new Map();
  for (const row of records) {
    const key = String(row.email ?? '').trim().toLowerCase();
    if (key) emails.set(key, (emails.get(key) || 0) + 1);
  }
  return records.map(row => {
    const email = String(row.email ?? '').trim();
    const phone = String(row.phoneNumber ?? '').trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const phoneDigits = phone.replace(/\D/g, '');
    const phoneValid = phoneDigits.length >= 7 && phoneDigits.length <= 15 && /^[+\d\s().-]+$/.test(phone);
    const accountAge = dayOffset(row.createdAt);
    return { ...row,
      emailCollision: !emailValid ? 'Not comparable' : emails.get(email.toLowerCase()) > 1 ? 'Repeated email' : 'Unique email',
      tenureBand: accountAge === null || accountAge > 0 ? 'Unknown' : accountAge >= -30 ? 'First 30 days' : accountAge >= -365 ? '31–365 days' : 'Over one year',
      contactCompleteness: emailValid && phoneValid ? 'Complete' : emailValid || phoneValid ? 'Partial' : 'Missing or invalid', accountState: row.active ? 'Active' : 'Inactive',
      emailState: !email ? 'Missing' : emailValid ? 'Format valid' : 'Check format',
      phoneState: !phone ? 'Missing' : phoneValid ? 'Format valid' : 'Check format',
      accountAge: accountAge === null || accountAge > 0 ? null : -accountAge };
  });
}
