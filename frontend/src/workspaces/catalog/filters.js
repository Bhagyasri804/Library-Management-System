import { number } from '../data';
export const filters = () => [
  { id: "out", label: "Out of stock", match: r => r.stockState === 'Out of stock' },
  { id: "low", label: "Low stock", match: r => r.stockState === 'Low stock' },
  { id: "missing", label: "Missing ISBN", match: r => !r.isbn },
  { id: "inconsistent", label: "Copy count mismatch", match: r => number(r.totalCopies) !== number(r.availableCopies) + number(r.issuedCopies) },
];
