// Keep the latest review first; vary the remaining posts within each UTC date.
// A seed lasts for this feed visit so loading another page does not reshuffle it.
export function mixReviewDates(rows,seed=''){
 const unique=[...new Map(rows.map(p=>[p.post_id||`${p.username}:${p.id}`,p])).values()];
 const stamp=p=>Date.parse(p.updated_at)||0;
 const hash=p=>{let h=2166136261;for(const c of seed+':'+p.username+':'+p.id)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
 unique.sort((a,b)=>stamp(b)-stamp(a)||String(a.username).localeCompare(String(b.username))||String(a.id).localeCompare(String(b.id)));
 const first=unique.shift();unique.sort((a,b)=>Math.floor(stamp(b)/86400000)-Math.floor(stamp(a)/86400000)||hash(a)-hash(b)||String(a.id).localeCompare(String(b.id)));
 return first?[first,...unique]:[];
}
