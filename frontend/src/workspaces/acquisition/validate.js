import { fields } from './fields';
export function validate(d, records) {
 if (!records.some(row=>row.toolId===d.recordId)) return 'Select a current library record.';
 for (const field of fields) {
  const value = d[field.key];
  if (field.required && !String(value ?? '').trim()) return `${field.label} is required.`;
  if (field.options && value && !field.options.includes(value)) return `Invalid ${field.label}.`;
  if (field.type==='number' && (!Number.isFinite(Number(value)) || Number(value)<field.min || Number(value)>field.max)) return `${field.label} is outside the permitted range.`;
 }
 if (!Number.isInteger(Number(d.copies)) || Number(d.copies)<1 || Number(d.copies)>1000) return 'Enter 1–1000 whole copies.'; if (d.unitCost === '' || !Number.isFinite(Number(d.unitCost)) || Number(d.unitCost)<0) return 'Enter a valid unit cost.'; if (!d.reason?.trim()) return 'Provide a justification.';
 return '';
}
