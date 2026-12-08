import { sum, count } from '../data';
export const metrics = rows => [
  { label: "Repeated email", value: rows.filter(r => r.emailCollision === "Repeated email").length, note: "Review accounts sharing the same normalized email address." },
  { label: "Members", value: rows.length, note: "Matching accounts" },
  { label: "Active", value: count(rows, r => r.active), note: "Enabled accounts" },
  { label: "Inactive", value: count(rows, r => !r.active), note: "Disabled accounts" },
  { label: "Students", value: count(rows, r => r.role === 'STUDENT'), note: "Student accounts" },
  { label: "Email review", value: count(rows, r => r.emailState !== 'Format valid'), note: "Missing or malformed email" },
  { label: "Recent accounts", value: count(rows, r => r.accountAge !== null && r.accountAge <= 30), note: "Joined in the last 30 days" },
  { label: "Missing valid contact", value: count(rows, r => r.contactCompleteness === 'Missing or invalid'), note: "Review accounts without a syntactically valid email or phone." },
  { label: "Long-standing members", value: count(rows, r => r.tenureBand === 'Over one year'), note: "Accounts created more than one year ago." },
];
