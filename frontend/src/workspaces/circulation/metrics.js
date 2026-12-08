import { sum, count } from '../data';
export const metrics = rows => [
  { label: "Fine review", value: rows.filter(r => r.fineReview === "Check amount").length, note: "Review missing, negative or nonnumeric fine amounts." },
  { label: "Loans", value: rows.length, note: "Matching issued records" },
  { label: "Overdue", value: count(rows, r => r.urgency === 'Overdue'), note: "Follow up with borrowers" },
  { label: "Due soon", value: count(rows, r => r.urgency === 'Due soon'), note: "Within three days" },
  { label: "Fines", value: '$' + sum(rows, 'fineAmount').toFixed(2), note: "Reported penalties" },
  { label: "Due today", value: count(rows, r => r.daysLeft === 0), note: "Returns scheduled today" },
  { label: "Long overdue", value: count(rows, r => r.overdueDuration >= 14), note: "At least 14 days past due" },
  { label: "Invalid loan dates", value: count(rows, r => r.dateSequence === 'Invalid'), note: "Review loans whose issue date occurs after the due date." },
  { label: "Due this week", value: count(rows, r => r.dueWindow === 'Next 7 days'), note: "Open loans due between today and seven days from today." },
];
