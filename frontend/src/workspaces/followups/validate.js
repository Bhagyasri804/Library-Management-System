import { fields } from './fields';
export function validate(d, records) {
 if (!records.some(row=>row.toolId===d.recordId)) return 'Select a current library record.';
 for (const field of fields) {
  const value = d[field.key];
  if (field.required && !String(value ?? '').trim()) return `${field.label} is required.`;
  if (field.options && value && !field.options.includes(value)) return `Invalid ${field.label}.`;
  if (field.type==='number' && (!Number.isFinite(Number(value)) || Number(value)<field.min || Number(value)>field.max)) return `${field.label} is outside the permitted range.`;
 }
 if (!d.date || !Number.isFinite(Date.parse(d.date))) return 'Choose a follow-up date.'; if (!d.channel) return 'Choose a contact method.';
 return '';
}
