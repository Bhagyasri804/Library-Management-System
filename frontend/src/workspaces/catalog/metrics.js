import { sum, count } from '../data';
export const metrics = rows => [
  { label: "Titles", value: rows.length, note: "Matching catalog records" },
  { label: "Total copies", value: sum(rows, 'totalCopies'), note: "Registered stock" },
  { label: "Available", value: sum(rows, 'availableCopies'), note: "Ready to issue" },
  { label: "Out of stock", value: count(rows, r => r.stockState === 'Out of stock'), note: "Requires stock review" },
];
