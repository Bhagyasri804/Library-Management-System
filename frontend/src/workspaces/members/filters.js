import { number } from '../data';
export const filters = () => [
  { id: "inactive", label: "Inactive", match: r => !r.active },
  { id: "student", label: "Students", match: r => r.role === 'STUDENT' },
  { id: "librarian", label: "Librarians", match: r => r.role === 'LIBRARIAN' },
  { id: "phone", label: "Missing phone", match: r => !r.phoneNumber },
];
