import { sum, count } from '../data';
export const metrics = rows => [
  { label: "Extended borrowing", value: rows.filter(r => r.durationReview === "Over 30 days").length, note: "Identify valid borrowing records spanning more than 30 days." },
  { label: "Loans", value: rows.length, note: "Matching history" },
  { label: "Returned", value: count(rows, r => Boolean(r.returnDate)), note: "Completed loans" },
  { label: "Open", value: count(rows, r => !r.returnDate), note: "Not yet returned" },
  { label: "Fines", value: '$' + sum(rows, 'fineAmount').toFixed(2), note: "Reported penalties" },
  { label: "On-time returns", value: count(rows, r => r.returnTiming === 'Returned on time'), note: "Completed by due date" },
  { label: "Late returns", value: count(rows, r => r.returnTiming === 'Returned late'), note: "Completed after due date" },
  { label: "Invalid loan chronology", value: count(rows, r => r.chronology === 'Invalid'), note: "Review future issue or return dates and dates in the wrong order." },
  { label: "Seven or more late days", value: count(rows, r => r.lateDays !== null && r.lateDays >= 7), note: "Open or completed loans exceeding the due date by at least seven days." },
];
