import { sum, count } from '../data';
export const metrics = rows => [
  { label: "Loans", value: rows.length, note: "Matching history" },
  { label: "Returned", value: count(rows, r => Boolean(r.returnDate)), note: "Completed loans" },
  { label: "Open", value: count(rows, r => !r.returnDate), note: "Not yet returned" },
  { label: "Fines", value: '$' + sum(rows, 'fineAmount').toFixed(2), note: "Reported penalties" },
];
