export function summarize(items) {
 return [{label:'Waiting plans',value:items.filter(r=>r.status==='Waiting').length},{label:'Reminders due',value:items.filter(r=>r.status!=='Completed' && r.date<=new Date().toISOString().slice(0,10)).length},{label:'Completed plans',value:items.filter(r=>r.status==='Completed').length}];
}
