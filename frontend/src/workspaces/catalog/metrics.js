import { sum, count } from '../data';
export const metrics = rows => [
  { label: "Duplicate ISBN", value: rows.filter(r => r.isbnCollision === "Repeated ISBN").length, note: "Repeated ISBNs require review before combining catalog entries." },
  { label: "Titles", value: rows.length, note: "Matching catalog records" },
  { label: "Total copies", value: sum(rows, 'totalCopies'), note: "Registered stock" },
  { label: "Available", value: sum(rows, 'availableCopies'), note: "Ready to issue" },
  { label: "Out of stock", value: count(rows, r => r.stockState === 'Out of stock'), note: "Requires stock review" },
  { label: "Stock discrepancies", value: count(rows, r => r.stockIntegrity === 'Check counts'), note: "Unbalanced or negative copy counts" },
  { label: "ISBN format issues", value: count(rows, r => r.isbnState !== 'Format valid'), note: "Format review only; not checksum validation" },
  { label: "ISBN checksum review", value: count(rows, r => r.isbnChecksum === 'Invalid'), note: "Identify titles with invalid ISBN checksums before catalog corrections." },
  { label: "Limited availability", value: count(rows, r => r.stockCoverage === 'Below 25%' || r.stockCoverage === 'No available copies'), note: "Review titles with no available copies or less than one quarter of stock available." },
];
