import { sum, count } from '../data';
export const metrics = rows => [
  { label: "Loans", value: rows.length, note: "Matching issued records" },
  { label: "Overdue", value: count(rows, r => r.urgency === 'Overdue'), note: "Follow up with borrowers" },
  { label: "Due soon", value: count(rows, r => r.urgency === 'Due soon'), note: "Within three days" },
  { label: "Fines", value: '$' + sum(rows, 'fineAmount').toFixed(2), note: "Reported penalties" },
];
