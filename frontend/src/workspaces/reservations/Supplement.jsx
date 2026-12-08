import React from 'react';
import Breakdown from '../Breakdown';

const dimensions = [
  { key: "wait", label: "Pending wait band", value: r => r.waitBand },
  { key: "month", label: "Request month", value: r => r.requestedMonth },
  { key: "status", label: "Reservation status", value: r => r.status },
  { key: "author", label: "Author", value: r => r.bookAuthor },
];

const reviewRules = [
  { key: "long", label: "Long pending requests", match: r => r.status === 'PENDING' && r.age !== null && r.age >= 14, description: "Requests still pending after at least 14 days." },
  { key: "recent", label: "New pending requests", match: r => r.status === 'PENDING' && r.age !== null && r.age < 3, description: "Requests placed within the last three days." },
  { key: "dates", label: "Date issues", match: r => r.dateState === 'Check request date', description: "Requests with absent, invalid or future reservation dates." },
];

export default function Supplement({ rows }) {
  return <Breakdown rows={rows} dimensions={dimensions} reviewRules={reviewRules}
    title="Reservation activity and waiting bands" recordLabel={r => `${r.bookTitle || 'Unknown book'} — ${r.waitBand}`} />;
}
