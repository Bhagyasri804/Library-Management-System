import { fields } from './fields';
export function validate(d, records) {
 if (!records.some(row=>row.toolId===d.recordId)) return 'Select a current library record.';
 for (const field of fields) {
  const value = d[field.key];
  if (field.required && !String(value ?? '').trim()) return `${field.label} is required.`;
  if (field.options && value && !field.options.includes(value)) return `Invalid ${field.label}.`;
  if (field.type==='number' && (!Number.isFinite(Number(value)) || Number(value)<field.min || Number(value)>field.max)) return `${field.label} is outside the permitted range.`;
 }
 if (d.pages === '' || !Number.isInteger(Number(d.pages)) || Number(d.pages)<0) return 'Enter a whole page count.'; if (!d.notes?.trim()) return 'Write a reading reflection.';
 return '';
}
