import { number } from '../data';
export const filters = () => [
  { id: "review05", label: "Repeated pending request", match: r => r.repeatRequest === "Repeated pending" },
  { id: "pending", label: "Pending", match: r => r.status === 'PENDING' },
  { id: "fulfilled", label: "Fulfilled", match: r => r.status === 'FULFILLED' },
  { id: "cancelled", label: "Cancelled", match: r => r.status === 'CANCELLED' },
  { id: "waiting", label: "Waiting 7+ days", match: r => r.status === 'PENDING' && r.age >= 7 },
  { id: "longwait", label: "Pending 14+ days", match: r => r.status === 'PENDING' && r.age !== null && r.age >= 14 },
  { id: "fresh", label: "Pending under 3 days", match: r => r.status === 'PENDING' && r.age !== null && r.age < 3 },
  { id: "datecheck", label: "Check request date", match: r => r.dateState === 'Check request date' },
  { id: "review03", label: "Pending for 30 days", match: r => r.requestPriority === 'Review' },
  { id: "review04", label: "Older requests", match: r => r.requestAgeBand === 'Over 90 days' },
];
