import { number } from '../data';
export const filters = () => [
  { id: "pending", label: "Pending", match: r => r.status === 'PENDING' },
  { id: "fulfilled", label: "Fulfilled", match: r => r.status === 'FULFILLED' },
  { id: "cancelled", label: "Cancelled", match: r => r.status === 'CANCELLED' },
  { id: "waiting", label: "Waiting 7+ days", match: r => r.status === 'PENDING' && r.age >= 7 },
];
