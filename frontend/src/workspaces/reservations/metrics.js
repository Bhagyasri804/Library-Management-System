import { sum, count } from '../data';
export const metrics = rows => [
  { label: "Repeated pending request", value: rows.filter(r => r.repeatRequest === "Repeated pending").length, note: "Review multiple pending requests for the same ISBN." },
  { label: "Requests", value: rows.length, note: "Matching reservations" },
  { label: "Pending", value: count(rows, r => r.status === 'PENDING'), note: "Awaiting fulfillment" },
  { label: "Fulfilled", value: count(rows, r => r.status === 'FULFILLED'), note: "Completed reservations" },
  { label: "Long wait", value: count(rows, r => r.status === 'PENDING' && r.age >= 7), note: "Pending at least seven days" },
  { label: "Pending 14+ days", value: count(rows, r => r.status === 'PENDING' && r.age !== null && r.age >= 14), note: "Long-running requests" },
  { label: "Date issues", value: count(rows, r => r.dateState === 'Check request date'), note: "Missing, invalid or future dates" },
  { label: "Pending for 30 days", value: count(rows, r => r.requestPriority === 'Review'), note: "Review personal requests pending for at least 30 days; this does not determine queue position." },
  { label: "Older requests", value: count(rows, r => r.requestAgeBand === 'Over 90 days'), note: "Requests created over 90 days ago, regardless of status." },
];
