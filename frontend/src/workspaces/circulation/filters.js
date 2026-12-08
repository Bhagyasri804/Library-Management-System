import { number } from '../data';
export const filters = () => [
  { id: "review05", label: "Fine review", match: r => r.fineReview === "Check amount" },
  { id: "overdue", label: "Overdue", match: r => r.urgency === 'Overdue' },
  { id: "soon", label: "Due within 3 days", match: r => r.urgency === 'Due soon' },
  { id: "fine", label: "Has a fine", match: r => number(r.fineAmount) > 0 },
  { id: "severe", label: "Overdue 14+ days", match: r => r.overdueDuration >= 14 },
  { id: "today", label: "Due today", match: r => r.daysLeft === 0 },
  { id: "contact", label: "Overdue without contact", match: r => r.overdueDuration > 0 && r.contactState === 'No contact' },
  { id: "review03", label: "Invalid loan dates", match: r => r.dateSequence === 'Invalid' },
  { id: "review04", label: "Due this week", match: r => r.dueWindow === 'Next 7 days' },
];
