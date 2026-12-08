export function summarize(items) {
 return [{label:'Journal entries',value:items.length},{label:'Pages recorded',value:items.reduce((s,r)=>s+Number(r.pages),0)},{label:'Finished entries',value:items.filter(r=>r.status==='Finished').length}];
}
