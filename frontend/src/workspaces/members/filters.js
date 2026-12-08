import { number } from '../data';
export const filters = () => [
  { id: "review05", label: "Repeated email", match: r => r.emailCollision === "Repeated email" },
  { id: "inactive", label: "Inactive", match: r => !r.active },
  { id: "student", label: "Students", match: r => r.role === 'STUDENT' },
  { id: "librarian", label: "Librarians", match: r => r.role === 'LIBRARIAN' },
  { id: "phone", label: "Missing phone", match: r => !r.phoneNumber },
  { id: "emailcheck", label: "Email needs review", match: r => r.emailState !== 'Format valid' },
  { id: "phonecheck", label: "Phone needs review", match: r => r.phoneState !== 'Format valid' },
  { id: "new", label: "Joined in last 30 days", match: r => r.accountAge !== null && r.accountAge <= 30 },
  { id: "review03", label: "Missing valid contact", match: r => r.contactCompleteness === 'Missing or invalid' },
  { id: "review04", label: "Long-standing members", match: r => r.tenureBand === 'Over one year' },
];
