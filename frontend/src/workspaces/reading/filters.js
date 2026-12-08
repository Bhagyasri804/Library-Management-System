import { number } from '../data';
export const filters = () => [
  { id: "review05", label: "Extended borrowing", match: r => r.durationReview === "Over 30 days" },
  { id: "returned", label: "Returned", match: r => Boolean(r.returnDate) },
  { id: "open", label: "Not returned", match: r => !r.returnDate },
  { id: "late", label: "Overdue", match: r => !r.returnDate && r.daysLeft !== null && r.daysLeft < 0 },
  { id: "soon", label: "Due soon", match: r => !r.returnDate && r.daysLeft !== null && r.daysLeft >= 0 && r.daysLeft <= 3 },
  { id: "returnedlate", label: "Returned late", match: r => r.returnTiming === 'Returned late' },
  { id: "ontime", label: "Returned on time", match: r => r.returnTiming === 'Returned on time' },
  { id: "longloan", label: "Loan duration 30+ days", match: r => r.loanDuration !== null && r.loanDuration >= 30 },
  { id: "review03", label: "Invalid loan chronology", match: r => r.chronology === 'Invalid' },
  { id: "review04", label: "Seven or more late days", match: r => r.lateDays !== null && r.lateDays >= 7 },
];
