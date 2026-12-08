import React from 'react';
import Breakdown from '../Breakdown';

const dimensions = [
  { key: "emailCollision", label: "Repeated email", value: r => r.emailCollision },
  { key: "tenureBand", label: "Membership tenure", value: r => r.tenureBand },
  { key: "contactCompleteness", label: "Contact completeness", value: r => r.contactCompleteness },
  { key: "role", label: "Role", value: r => r.role },
  { key: "status", label: "Account status", value: r => r.accountState },
  { key: "email", label: "Email format", value: r => r.emailState },
  { key: "phone", label: "Phone format", value: r => r.phoneState },
];

const reviewRules = [
  { key: "review05", label: "Repeated email", match: r => r.emailCollision === "Repeated email", description: "Review accounts sharing the same normalized email address." },
  { key: "review04", label: "Long-standing members", match: r => r.tenureBand === 'Over one year', description: "Accounts created more than one year ago." },
  { key: "review03", label: "Missing valid contact", match: r => r.contactCompleteness === 'Missing or invalid', description: "Review accounts without a syntactically valid email or phone." },
  { key: "email", label: "Email review", match: r => r.emailState !== 'Format valid', description: "Review email syntax; this does not confirm deliverability." },
  { key: "phone", label: "Phone review", match: r => r.phoneState !== 'Format valid', description: "Check missing or unusual phone formats." },
  { key: "new", label: "Recent members", match: r => r.accountAge !== null && r.accountAge <= 30, description: "Accounts created in the last 30 days." },
];

export default function Supplement({ rows }) {
  return <Breakdown rows={rows} dimensions={dimensions} reviewRules={reviewRules}
    title="Membership quality and distribution" recordLabel={r => `${r.fullName || 'Unnamed member'} — ${r.role || 'Unknown role'}`} />;
}
