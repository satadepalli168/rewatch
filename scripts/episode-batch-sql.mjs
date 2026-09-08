import {readFile,writeFile,mkdir} from 'node:fs/promises';
const data=JSON.parse(await readFile(process.argv[2]||'catalog-import/episodes-batch.json','utf8'));
const literal=v=>v==null?'null':typeof v==='number'?String(v):"'"+String(v).replaceAll("'","''")+"'";
let batch=0;await mkdir('catalog-import/episode-sql',{recursive:true});
for(const [table,columns,keys] of [['show_seasons',['title_id','season_number','name','episode_count'],['title_id','season_number']],['show_episodes',['title_id','season_number','episode_number','name','runtime'],['title_id','season_number','episode_number']]]){
 const rows=data[table==='show_seasons'?'seasons':'episodes'];let values=[];let size=0;
 async function flush(){if(!values.length)return;const fields=columns.filter(c=>!keys.includes(c));const sql=`insert into public.${table} (${columns.join(',')}) values ${values.join(',')} on conflict(${keys.join(',')}) do update set ${fields.map(c=>`${c}=excluded.${c}`).join(',')};`;await writeFile(`catalog-import/episode-sql/${batch++}.sql`,sql);values=[];size=0;}
 for(const row of rows){const tuple='('+columns.map(c=>literal(row[c])).join(',')+')';if(size+tuple.length>110000)await flush();values.push(tuple);size+=tuple.length+1;}await flush();
}
if(data.runtimes.length)await writeFile(`catalog-import/episode-sql/${batch++}.sql`,`update public.titles t set runtime=v.runtime from (values ${data.runtimes.map(r=>`(${literal(r.id)},${r.runtime})`).join(',')}) as v(id,runtime) where t.id=v.id and t.runtime is null and t.deleted_at is null;`);
console.log(JSON.stringify({batches:batch,seasons:data.seasons.length,episodes:data.episodes.length}));
