export function summarize(items) {
 return [{label:'Proposals',value:items.length},{label:'Requested copies',value:items.reduce((s,r)=>s+Number(r.copies),0)},{label:'Estimated cost (INR)',value:items.reduce((s,r)=>s+Number(r.copies)*Number(r.unitCost),0).toFixed(2)}];
}
