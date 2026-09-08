// Render a bounded catalog batch for the Supabase migration connector. No credentials needed.
import {readFile} from 'node:fs/promises';
const [file,offset='0',limit='30']=process.argv.slice(2);
if(!file)throw new Error('Usage: catalog-batch-sql.mjs input.json [offset] [limit]');
const payload=JSON.parse(await readFile(file,'utf8'));
const rows=payload.rows.slice(Number(offset),Number(offset)+Math.min(50,Number(limit)));
if(!rows.length)throw new Error('No rows in this batch');
const columns=['id','tmdb_id','kind','title','release_date','year','language','original_language','edition_type','audio_languages','spoken_languages','runtime','genres','moods','director','cast','poster','backdrop','overview','source_url','providers','videos','imported_at'];
const json=JSON.stringify(rows).replaceAll("'","''");
console.log(`insert into public.titles (${columns.map(c=>'"'+c+'"').join(',')}) select ${columns.map(c=>'"'+c+'"').join(',')} from jsonb_populate_recordset(null::public.titles, '${json}'::jsonb)
on conflict(id) do update set release_date=coalesce(titles.release_date,excluded.release_date),runtime=coalesce(titles.runtime,excluded.runtime),providers=(coalesce(titles.providers,'{}'::jsonb)-'IN'-'US')||excluded.providers,poster=coalesce(nullif(titles.poster,''),excluded.poster),backdrop=coalesce(nullif(titles.backdrop,''),excluded.backdrop),original_language=coalesce(titles.original_language,excluded.original_language),imported_at=excluded.imported_at where titles.deleted_at is null;`);
