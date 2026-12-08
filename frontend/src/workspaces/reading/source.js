import { api } from '../../services/api';
import { number, dayOffset } from '../data';
export async function load() {
  const records = await api.getStudentBorrowedBooks();
  if (!Array.isArray(records)) throw new Error('Invalid records response');
  return records.map(row => {
    const due = dayOffset(row.dueDate);
    const returned = dayOffset(row.returnDate);
    const issued = dayOffset(row.issueDate);
    const completed = Boolean(row.returnDate);
    const daysLeft = completed ? null : due;
    const loanDuration = issued === null || (completed && returned === null) ? null : Math.max(0, (completed ? returned : 0) - issued);
    const returnTiming = completed ? (returned === null || due === null ? 'Unknown' : returned > due ? 'Returned late' : 'Returned on time') : (due === null ? 'Unknown' : due < 0 ? 'Overdue' : 'Open');
    return { ...row,
      durationReview: issued === null || issued > 0 || (completed && (returned === null || returned < issued || returned > 0)) ? 'Unknown' : loanDuration > 30 ? 'Over 30 days' : 'Up to 30 days',
      lateDays: due === null || (completed && returned === null) ? null : Math.max(0, (completed ? returned : 0) - due),
      chronology: issued === null || due === null || (completed && returned === null) ? 'Unknown' : due < issued || (completed && returned < issued) || issued > 0 || (completed && returned > 0) ? 'Invalid' : 'Valid', daysLeft, loanDuration, returnTiming, issueMonth: /^\d{4}-\d{2}/.test(row.issueDate || '') ? row.issueDate.slice(0, 7) : 'Unknown' };
  });
}
