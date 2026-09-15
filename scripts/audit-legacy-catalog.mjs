import {writeFile} from 'node:fs/promises';
const headers={Authorization:'Bearer '+process.env.TMDB_READ_TOKEN};
async function get(path){const r=await fetch('https://api.themoviedb.org/3'+path,{headers});if(!r.ok)throw Error('TMDB '+r.status);return r.json();}
const companies=new Map();
for(const name of ['Disney','Marvel','Lucasfilm']){let page=1,total=1;do{const d=await get('/search/company?query='+name+'&page='+page);total=d.total_pages;for(const c of d.results)if(/disney|marvel|lucasfilm/i.test(c.name))companies.set(c.id,c.name);page++;}while(page<=total);}
const titles=new Map();
for(const kind of ['movie','tv']){let page=1,total=1;do{const d=await get('/discover/'+kind+'?with_companies='+[...companies.keys()].join('|')+'&'+(kind==='movie'?'primary_release_date':'first_air_date')+'.lte=1999-12-31&page='+page);total=Math.min(d.total_pages,500);for(const t of d.results)titles.set(kind+'-'+t.id,{id:kind+'-'+t.id,kind,tmdb_id:t.id});page++;}while(page<=total);}
const rows=[];let done=0;const queue=[...titles.values()];await Promise.all(Array.from({length:5},async()=>{for(;;){const t=queue.pop();if(!t)return;const d=await get('/'+t.kind+'/'+t.tmdb_id);rows.push({...t,title:d.title||d.name,studios:d.production_companies.map(c=>c.name)});done++;}}));
const json=JSON.stringify(rows).replaceAll("'","''");
await writeFile('database/legacy-studio-credits.sql',`-- Verified TMDB production credits for pre-2000 Disney, Marvel and Lucasfilm titles.\nupdate public.titles t set studios=array(select distinct s from unnest(coalesce(t.studios,'{}')||x.studios) s) from jsonb_to_recordset('${json}'::jsonb) as x(kind text,tmdb_id int,studios text[]) where t.kind=x.kind and t.tmdb_id=x.tmdb_id;\n`);
console.log(JSON.stringify({verifiedTitles:rows.length,companies:companies.size}));
