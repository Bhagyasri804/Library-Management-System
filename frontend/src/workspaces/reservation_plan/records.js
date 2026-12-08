import { load as loadRecords } from '../reservations/source';
export async function load() {
 const rows = await loadRecords();
 return rows.filter(row => row.id != null || row.recordId != null || row.reservationId != null).map(row => ({...row, toolId:String(row.id ?? row.recordId ?? row.reservationId)}));
}
export function options(records) {
 return records.map(row => ({value:row.toolId,label:row.bookTitle || row.name || row.title || row.email || `Record ${row.toolId}`}));
}
export function heading(item, records) {
 return options(records).find(row=>row.value===item.recordId)?.label || `Record ${item.recordId} (not in current data)`;
}
