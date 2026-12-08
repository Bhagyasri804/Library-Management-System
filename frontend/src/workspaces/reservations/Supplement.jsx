import React from 'react';
import Breakdown from '../Breakdown';

const dimensions = [
  { key: "repeatRequest", label: "Repeated pending request", value: r => r.repeatRequest },
  { key: "requestAgeBand", label: "Request age band", value: r => r.requestAgeBand },
  { key: "requestPriority", label: "Personal request priority", value: r => r.requestPriority },
  { key: "wait", label: "Pending wait band", value: r => r.waitBand },
  { key: "month", label: "Request month", value: r => r.requestedMonth },
  { key: "status", label: "Reservation status", value: r => r.status },
  { key: "author", label: "Author", value: r => r.bookAuthor },
];

const reviewRules = [
  { key: "review05", label: "Repeated pending request", match: r => r.repeatRequest === "Repeated pending", description: "Review multiple pending requests for the same ISBN." },
  { key: "review04", label: "Older requests", match: r => r.requestAgeBand === 'Over 90 days', description: "Requests created over 90 days ago, regardless of status." },
  { key: "review03", label: "Pending for 30 days", match: r => r.requestPriority === 'Review', description: "Review personal requests pending for at least 30 days; this does not determine queue position." },
  { key: "long", label: "Long pending requests", match: r => r.status === 'PENDING' && r.age !== null && r.age >= 14, description: "Requests still pending after at least 14 days." },
  { key: "recent", label: "New pending requests", match: r => r.status === 'PENDING' && r.age !== null && r.age < 3, description: "Requests placed within the last three days." },
  { key: "dates", label: "Date issues", match: r => r.dateState === 'Check request date', description: "Requests with absent, invalid or future reservation dates." },
];

export default function Supplement({ rows }) {
  return <Breakdown rows={rows} dimensions={dimensions} reviewRules={reviewRules}
    title="Reservation activity and waiting bands" recordLabel={r => `${r.bookTitle || 'Unknown book'} — ${r.waitBand}`} />;
}
