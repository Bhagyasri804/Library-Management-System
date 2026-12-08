export function summarize(items) {
 return [{label:'Open tasks',value:items.filter(r=>r.status==='Open').length},{label:'Due or overdue',value:items.filter(r=>r.status==='Open' && r.date<=new Date().toISOString().slice(0,10)).length},{label:'Resolved',value:items.filter(r=>r.status==='Resolved').length}];
}
