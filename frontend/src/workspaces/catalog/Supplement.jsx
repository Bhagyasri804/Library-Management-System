import React from 'react';
import Breakdown from '../Breakdown';

const dimensions = [
  { key: "isbnChecksum", label: "ISBN checksum", value: r => r.isbnChecksum },
  { key: "category", label: "Category", value: r => r.categoryName },
  { key: "stock", label: "Stock state", value: r => r.stockState },
  { key: "integrity", label: "Stock integrity", value: r => r.stockIntegrity },
  { key: "isbn", label: "ISBN format", value: r => r.isbnState },
];

const reviewRules = [
  { key: "review03", label: "ISBN checksum review", match: r => r.isbnChecksum === 'Invalid', description: "Identify titles with invalid ISBN checksums before catalog corrections." },
  { key: "counts", label: "Stock discrepancy", match: r => r.stockIntegrity === 'Check counts', description: "Compare registered, issued and available counts before making corrections." },
  { key: "isbn", label: "ISBN review", match: r => r.isbnState !== 'Format valid', description: "Review absent or malformed ISBN values; checksum validation is not included." },
  { key: "demand", label: "High utilization", match: r => r.utilization !== null && r.utilization >= 80, description: "Titles with at least 80% of registered copies issued." },
];

export default function Supplement({ rows }) {
  return <Breakdown rows={rows} dimensions={dimensions} reviewRules={reviewRules}
    title="Catalog distribution and stock review" recordLabel={r => `${r.title || 'Untitled'} — ${r.author || 'Unknown author'}`} />;
}
