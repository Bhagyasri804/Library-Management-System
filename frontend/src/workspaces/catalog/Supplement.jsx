import React from 'react';
import { number } from '../data';
const checks = [
  { label: "Missing ISBN", match: r => !r.isbn },
  { label: "Copy count mismatch", match: r => number(r.totalCopies) !== number(r.availableCopies) + number(r.issuedCopies) },
  { label: "Uncategorized", match: r => !r.categoryName },
];
export default function Supplement({ rows }) {
  return <section className="ws-supplement"><h3>Review checklist</h3><p>Counts reflect the currently filtered records.</p><ul>{checks.map(check => {
    const matches = rows.filter(check.match);
    return <li key={check.label}><strong>{check.label}: {matches.length}</strong>{matches.length > 0 && <ul>{matches.slice(0, 5).map(row => <li key={row.id}>{row.title || row.bookTitle || row.fullName || `Record ${row.id}`}</li>)}</ul>}</li>;
  })}</ul></section>;
}
