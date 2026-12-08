import React from 'react';
import Breakdown from '../Breakdown';

const dimensions = [
  { key: "durationReview", label: "Extended borrowing", value: r => r.durationReview },
  { key: "lateDays", label: "Days past due", value: r => r.lateDays },
  { key: "chronology", label: "Loan chronology", value: r => r.chronology },
  { key: "month", label: "Issue month", value: r => r.issueMonth },
  { key: "timing", label: "Return timing", value: r => r.returnTiming },
  { key: "author", label: "Author", value: r => r.bookAuthor },
  { key: "status", label: "Loan status", value: r => r.status },
];

const reviewRules = [
  { key: "review05", label: "Extended borrowing", match: r => r.durationReview === "Over 30 days", description: "Identify valid borrowing records spanning more than 30 days." },
  { key: "review04", label: "Seven or more late days", match: r => r.lateDays !== null && r.lateDays >= 7, description: "Open or completed loans exceeding the due date by at least seven days." },
  { key: "review03", label: "Invalid loan chronology", match: r => r.chronology === 'Invalid', description: "Review future issue or return dates and dates in the wrong order." },
  { key: "late", label: "Returned late", match: r => r.returnTiming === 'Returned late', description: "Completed loans that exceeded their due dates." },
  { key: "open", label: "Currently overdue", match: r => r.returnTiming === 'Overdue', description: "Open loans that need to be returned." },
  { key: "long", label: "Long duration", match: r => r.loanDuration !== null && r.loanDuration >= 30, description: "Loans held for at least 30 days, including open loans." },
];

export default function Supplement({ rows }) {
  return <Breakdown rows={rows} dimensions={dimensions} reviewRules={reviewRules}
    title="Reading activity and return habits" recordLabel={r => `${r.bookTitle || 'Unknown book'} — ${r.returnTiming}`} />;
}
