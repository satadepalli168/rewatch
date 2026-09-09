import {releaseCalendar} from '../backend/features/releases/calendar.js';
export default async function handler(req,res){
 res.setHeader('Content-Type','application/json');
 if(req.method!=='GET'){res.statusCode=405;res.end(JSON.stringify({error:'Method not allowed'}));return;}
 const region=new URL(req.url,'https://rewatch.world').searchParams.get('region')||'IN';
 if(!['IN','US'].includes(region)){res.statusCode=400;res.end(JSON.stringify({error:'Unsupported region'}));return;}
 try{const data=await releaseCalendar(region);res.setHeader('Cache-Control','public, s-maxage=3600, stale-while-revalidate=600');res.end(JSON.stringify(data));}
 catch{res.statusCode=503;res.end(JSON.stringify({error:'Release dates are temporarily unavailable. Please try again later.'}));}
}
