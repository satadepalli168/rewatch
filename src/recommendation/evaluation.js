const ids=rows=>rows.map(row=>typeof row==='string'?row:row.id);
export function recallAtK(ranked,relevant,k=10){
 const truth=new Set(relevant),found=ids(ranked).slice(0,k).filter(id=>truth.has(id)).length;
 return truth.size?found/truth.size:0;
}
export function ndcgAtK(ranked,relevance,k=10){
 const gain=id=>Number(relevance instanceof Map?relevance.get(id):relevance[id])||0;
 const dcg=ids(ranked).slice(0,k).reduce((sum,id,index)=>sum+(2**gain(id)-1)/Math.log2(index+2),0);
 const values=relevance instanceof Map?[...relevance.values()]:Object.values(relevance||{});
 const ideal=values.map(Number).sort((a,b)=>b-a).slice(0,k).reduce((sum,value,index)=>sum+(2**value-1)/Math.log2(index+2),0);
 return ideal?dcg/ideal:0;
}
export function averagePrecisionAtK(ranked,relevant,k=10){
 const truth=new Set(relevant);let hits=0,total=0;
 ids(ranked).slice(0,k).forEach((id,index)=>{if(truth.has(id)){hits++;total+=hits/(index+1);}});
 return truth.size?total/Math.min(truth.size,k):0;
}
export function intraListDiversityAtK(ranked,k=10){
 const rows=ranked.slice(0,k);if(rows.length<2)return 0;let distance=0,pairs=0;
 for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){
  const a=new Set(rows[i].genres||[]),b=new Set(rows[j].genres||[]),union=new Set([...a,...b]);
  distance+=union.size?1-[...a].filter(value=>b.has(value)).length/union.size:0;pairs++;
 }
 return pairs?distance/pairs:0;
}
export const coldStartCoverage=(ranked,catalog,k=10)=>catalog.length?new Set(ids(ranked).slice(0,k)).size/Math.min(k,catalog.length):0;
