import { sum, count } from '../data';
export const metrics = rows => [
  { label: "Requests", value: rows.length, note: "Matching reservations" },
  { label: "Pending", value: count(rows, r => r.status === 'PENDING'), note: "Awaiting fulfillment" },
  { label: "Fulfilled", value: count(rows, r => r.status === 'FULFILLED'), note: "Completed reservations" },
  { label: "Long wait", value: count(rows, r => r.status === 'PENDING' && r.age >= 7), note: "Pending at least seven days" },
];
