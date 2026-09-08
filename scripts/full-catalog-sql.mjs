import {readFile,writeFile,mkdir} from 'node:fs/promises';
const [input='catalog-import/full-languages/rows.ndjson',directory='catalog-import/full-languages/sql',skipFile]=process.argv.slice(2);
const skipped=new Set(skipFile?JSON.parse(await readFile(skipFile,'utf8')):[]),map=new Map();for(const line of (await readFile(input,'utf8')).split('\n')){if(!line)continue;try{const row=JSON.parse(line);if(!skipped.has(row.id))map.set(row.id,row);}catch{}}
const rows=[...map.values()],columns=['id','tmdb_id','kind','title','year','language','original_language','edition_type','audio_languages','spoken_languages','runtime','genres','moods','director','cast','poster','backdrop','overview','source_url','providers','videos','imported_at'];
const arrays=new Set(['audio_languages','spoken_languages','genres','moods','cast']),objects=new Set(['providers','videos']);
const literal=v=>v==null?'null':typeof v==='number'?String(v):"'"+String(v).replaceAll("'","''")+"'";
const value=(row,key)=>arrays.has(key)?`ARRAY[${(row[key]||[]).map(literal).join(',')}]::text[]`:objects.has(key)?literal(JSON.stringify(row[key]))+'::jsonb':literal(row[key]);
const prefix=`insert into public.titles (${columns.map(c=>'"'+c+'"').join(',')}) values `;
const suffix=` on conflict(id) do update set runtime=coalesce(titles.runtime,excluded.runtime),providers=(coalesce(titles.providers,'{}'::jsonb)-'IN'-'US')||excluded.providers,poster=coalesce(nullif(titles.poster,''),excluded.poster),backdrop=coalesce(nullif(titles.backdrop,''),excluded.backdrop),original_language=coalesce(titles.original_language,excluded.original_language),imported_at=excluded.imported_at where titles.deleted_at is null;`;
await mkdir(directory,{recursive:true});let batch=[],bytes=0,files=0;const manifests=[];
async function flush(){if(!batch.length)return;await writeFile(`${directory}/${files}.sql`,prefix+batch.map(r=>r.sql).join(',')+suffix);manifests.push({file:files,ids:batch.map(r=>r.id)});files++;batch=[];bytes=0;}
for(const row of rows){const sql='('+columns.map(c=>value(row,c)).join(',')+')';const size=Buffer.byteLength(sql);if(bytes+size>155000)await flush();batch.push({id:row.id,sql});bytes+=size+1;}await flush();await writeFile(directory+'/manifest.json',JSON.stringify(manifests));console.log(JSON.stringify({rows:rows.length,batches:files,directory}));
