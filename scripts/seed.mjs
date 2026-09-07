import {catalog} from '../src/catalog.js';
import {writeFile} from 'node:fs/promises';
const quote=v=>v===null||v===undefined?'null':"'"+String(v).replaceAll("'","''")+"'";
const arr=v=>'ARRAY['+v.map(quote).join(',')+']::text[]';
const columns=['id','tmdb_id','title','year','kind','language','runtime','genres','moods','director','cast','poster','backdrop','overview','tagline','source_url'];
const rows=catalog.map(m=>'('+columns.map(k=>Array.isArray(m[k])?arr(m[k]):quote(m[k])).join(',')+')');
await writeFile(new URL('../database/seed.sql',import.meta.url),'-- Curated starter data. Replace metadata and posters with scripts/import-tmdb.mjs.\nINSERT INTO public.titles ('+columns.map(k=>'"'+k+'"').join(',')+') VALUES\n'+rows.join(',\n')+'\nON CONFLICT(id) DO NOTHING;\n');
