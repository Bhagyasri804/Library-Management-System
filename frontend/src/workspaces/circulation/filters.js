import { number } from '../data';
export const filters = () => [
  { id: "overdue", label: "Overdue", match: r => r.urgency === 'Overdue' },
  { id: "soon", label: "Due within 3 days", match: r => r.urgency === 'Due soon' },
  { id: "fine", label: "Has a fine", match: r => number(r.fineAmount) > 0 },
];
