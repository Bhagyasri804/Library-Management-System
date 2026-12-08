import React from 'react';
import { number } from '../data';
const checks = [
  { label: "Overdue loans", match: r => r.urgency === 'Overdue' },
  { label: "Due soon", match: r => r.urgency === 'Due soon' },
  { label: "Missing due dates", match: r => r.daysLeft === null },
];
export default function Supplement({ rows }) {
  return <section className="ws-supplement"><h3>Review checklist</h3><p>Counts reflect the currently filtered records.</p><ul>{checks.map(check => {
    const matches = rows.filter(check.match);
    return <li key={check.label}><strong>{check.label}: {matches.length}</strong>{matches.length > 0 && <ul>{matches.slice(0, 5).map(row => <li key={row.id}>{row.title || row.bookTitle || row.fullName || `Record ${row.id}`}</li>)}</ul>}</li>;
  })}</ul></section>;
}
