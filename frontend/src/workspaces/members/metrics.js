import { sum, count } from '../data';
export const metrics = rows => [
  { label: "Members", value: rows.length, note: "Matching accounts" },
  { label: "Active", value: count(rows, r => r.active), note: "Enabled accounts" },
  { label: "Inactive", value: count(rows, r => !r.active), note: "Disabled accounts" },
  { label: "Students", value: count(rows, r => r.role === 'STUDENT'), note: "Student accounts" },
];
