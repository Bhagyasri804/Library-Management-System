import React from 'react';
import Breakdown from '../Breakdown';
import { number } from '../data';

const dimensions = [
  { key: "fineReview", label: "Fine review", value: r => r.fineReview },
  { key: "dueWindow", label: "Due window", value: r => r.dueWindow },
  { key: "dateSequence", label: "Loan date sequence", value: r => r.dateSequence },
  { key: "follow", label: "Follow-up band", value: r => r.followUp },
  { key: "contact", label: "Contact readiness", value: r => r.contactState },
  { key: "fine", label: "Fine status", value: r => number(r.fineAmount) > 0 ? 'Fine reported' : 'No fine' },
  { key: "date", label: "Due date", value: r => r.dueDate },
];

const reviewRules = [
  { key: "review05", label: "Fine review", match: r => r.fineReview === "Check amount", description: "Review missing, negative or nonnumeric fine amounts." },
  { key: "review04", label: "Due this week", match: r => r.dueWindow === 'Next 7 days', description: "Open loans due between today and seven days from today." },
  { key: "review03", label: "Invalid loan dates", match: r => r.dateSequence === 'Invalid', description: "Review loans whose issue date occurs after the due date." },
  { key: "severe", label: "Long overdue", match: r => r.overdueDuration >= 14, description: "Prioritize these open loans for follow-up." },
  { key: "today", label: "Due today", match: r => r.daysLeft === 0, description: "Loans scheduled to be returned today." },
  { key: "contact", label: "Missing contact", match: r => r.overdueDuration > 0 && r.contactState === 'No contact', description: "Check borrower contact records before attempting follow-up." },
];

export default function Supplement({ rows }) {
  return <Breakdown rows={rows} dimensions={dimensions} reviewRules={reviewRules}
    title="Return workload and follow-up" recordLabel={r => `${r.bookTitle || 'Unknown book'} — ${r.studentName || 'Unknown borrower'}`} />;
}
