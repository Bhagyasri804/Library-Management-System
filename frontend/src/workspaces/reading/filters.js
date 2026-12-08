import { number } from '../data';
export const filters = () => [
  { id: "returned", label: "Returned", match: r => Boolean(r.returnDate) },
  { id: "open", label: "Not returned", match: r => !r.returnDate },
  { id: "late", label: "Overdue", match: r => !r.returnDate && r.daysLeft !== null && r.daysLeft < 0 },
  { id: "soon", label: "Due soon", match: r => !r.returnDate && r.daysLeft !== null && r.daysLeft >= 0 && r.daysLeft <= 3 },
];
