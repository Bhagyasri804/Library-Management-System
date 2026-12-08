import React from 'react';
import Breakdown from '../Breakdown';
import { number } from '../data';

const dimensions = [
  { key: "follow", label: "Follow-up band", value: r => r.followUp },
  { key: "contact", label: "Contact readiness", value: r => r.contactState },
  { key: "fine", label: "Fine status", value: r => number(r.fineAmount) > 0 ? 'Fine reported' : 'No fine' },
  { key: "date", label: "Due date", value: r => r.dueDate },
];

const reviewRules = [
  { key: "severe", label: "Long overdue", match: r => r.overdueDuration >= 14, description: "Prioritize these open loans for follow-up." },
  { key: "today", label: "Due today", match: r => r.daysLeft === 0, description: "Loans scheduled to be returned today." },
  { key: "contact", label: "Missing contact", match: r => r.overdueDuration > 0 && r.contactState === 'No contact', description: "Check borrower contact records before attempting follow-up." },
];

export default function Supplement({ rows }) {
  return <Breakdown rows={rows} dimensions={dimensions} reviewRules={reviewRules}
    title="Return workload and follow-up" recordLabel={r => `${r.bookTitle || 'Unknown book'} — ${r.studentName || 'Unknown borrower'}`} />;
}
