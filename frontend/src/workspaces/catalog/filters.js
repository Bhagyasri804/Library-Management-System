import { number } from '../data';
export const filters = () => [
  { id: "review05", label: "Duplicate ISBN", match: r => r.isbnCollision === "Repeated ISBN" },
  { id: "out", label: "Out of stock", match: r => r.stockState === 'Out of stock' },
  { id: "low", label: "Low stock", match: r => r.stockState === 'Low stock' },
  { id: "missing", label: "Missing ISBN", match: r => !r.isbn },
  { id: "inconsistent", label: "Copy count mismatch", match: r => number(r.totalCopies) !== number(r.availableCopies) + number(r.issuedCopies) },
  { id: "integrity", label: "Check stock counts", match: r => r.stockIntegrity === 'Check counts' },
  { id: "isbnformat", label: "Check ISBN format", match: r => r.isbnState === 'Check format' },
  { id: "highuse", label: "Issued at least 80%", match: r => r.utilization !== null && r.utilization >= 80 },
  { id: "review03", label: "ISBN checksum review", match: r => r.isbnChecksum === 'Invalid' },
  { id: "review04", label: "Limited availability", match: r => r.stockCoverage === 'Below 25%' || r.stockCoverage === 'No available copies' },
];
