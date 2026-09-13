import {featureActive} from './weekly-selection.js';
export function sortReleaseRows(rows,{key='year',direction=1}={}){
 return [...rows].sort((a,b)=>{
  const priority=Number(featureActive(b)||b.push_to_announcement===true)-Number(featureActive(a)||a.push_to_announcement===true);if(priority)return priority;
  if(key==='title')return direction*String(a.title).localeCompare(String(b.title));
  const dateValue=m=>{
   const date=[m.display_date,...(m.events||[]).map(e=>e.date),m.premiere_date,m.release_date].find(d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')&&!Number.isNaN(Date.parse(d)));
   return date?Number(date.replaceAll('-','')):Number(m.year)>0?Number(m.year)*10000+101:null;
  };
  const av=dateValue(a),bv=dateValue(b);if(av===null||bv===null)return av===bv?String(a.title).localeCompare(String(b.title)):av===null?1:-1;
  return direction*(av-bv)||String(a.title).localeCompare(String(b.title));
 });
}
