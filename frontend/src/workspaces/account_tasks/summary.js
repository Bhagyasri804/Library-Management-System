export function summarize(items) {
 return [{label:'Open reviews',value:items.filter(r=>r.status!=='Completed').length},{label:'Contact corrections',value:items.filter(r=>r.category==='Contact correction').length},{label:'Completed',value:items.filter(r=>r.status==='Completed').length}];
}
