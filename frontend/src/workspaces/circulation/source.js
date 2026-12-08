import { api } from '../../services/api';
import { number, dayOffset } from '../data';
export async function load() {
  const records = await api.getIssuedBooks();
  if (!Array.isArray(records)) throw new Error('Invalid records response');
  return records.map(row => {
    const daysLeft = dayOffset(row.dueDate);
    const overdue = daysLeft !== null && daysLeft < 0;
    const followUp = daysLeft === null ? 'Missing date' : daysLeft <= -14 ? '14+ days overdue' : daysLeft < 0 ? '1–13 days overdue' : daysLeft === 0 ? 'Due today' : daysLeft <= 3 ? 'Due in 1–3 days' : 'Later';
    return { ...row,
      fineReview: row.fineAmount == null || String(row.fineAmount).trim() === '' || !Number.isFinite(Number(row.fineAmount)) || Number(row.fineAmount) < 0 ? 'Check amount' : Number(row.fineAmount) > 0 ? 'Fine recorded' : 'No fine',
      dueWindow: daysLeft === null ? 'Unknown' : daysLeft < 0 ? 'Past due' : daysLeft <= 7 ? 'Next 7 days' : daysLeft <= 30 ? 'Next 8–30 days' : 'Beyond 30 days',
      dateSequence: dayOffset(row.issueDate) === null || daysLeft === null ? 'Unknown' : dayOffset(row.issueDate) > daysLeft ? 'Invalid' : 'Valid', daysLeft, urgency: daysLeft === null ? 'Unknown' : overdue ? 'Overdue' : daysLeft <= 3 ? 'Due soon' : 'On track', followUp, contactState: row.studentEmail || row.studentPhone ? 'Contact available' : 'No contact', overdueDuration: overdue ? -daysLeft : 0 };
  });
}
