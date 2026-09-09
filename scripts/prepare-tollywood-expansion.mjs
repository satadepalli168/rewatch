// Render a reviewed, idempotent soundtrack import. Never connects to a database.
import fs from 'node:fs/promises';
const batch=JSON.parse(await fs.readFile('catalog-import/tollywood-expanded.json','utf8')).concat(JSON.parse(await fs.readFile('catalog-import/tollywood-early.json','utf8')));
// Search results include dubbed editions: exclude those whose track lists did not match Telugu.
const exclude=new Set(['movie-199160','movie-350312','movie-868660','movie-226829','movie-']);
const reviewed=batch.filter(x=>!exclude.has(x.film_id)&&!x.album.collectionName.startsWith('Simhadri'));
const q=v=>v==null?'null':"'"+String(v).replaceAll("'","''")+"'";
const sql=['-- Rewatch only: ohgudqjjbloagcztxviz. Reviewed Apple soundtrack metadata, 2026-09-09.','begin;'];let tracks=0;
for(const x of reviewed){const a=x.album,id='apple-album-'+a.collectionId;
const insert=(id,kind,title,creator,url,poster,albumId)=>sql.push(`insert into public.music_catalog(id,kind,title,creator,language,url,poster,album_id,title_id) select ${[id,kind,title,creator,'Telugu',url,poster,albumId,x.film_id].map(q).join(',')} where exists(select 1 from public.titles where id=${q(x.film_id)} and deleted_at is null) on conflict do nothing;`);
insert(id,'album',a.collectionName,a.artistName,a.collectionViewUrl,a.artworkUrl100,null);
for(const t of x.tracks){insert('apple-song-'+t.trackId,'song',t.trackName,t.artistName,t.trackViewUrl,t.artworkUrl100,id);tracks++;}}
sql.push('commit;',"select language,kind,count(*) from public.music_catalog where deleted_at is null group by language,kind order by language,kind;");
await fs.writeFile('database/tollywood-expanded-20260909.sql',sql.join('\n')+'\n');await fs.writeFile('catalog-import/tollywood-reviewed.json',JSON.stringify(reviewed));console.log({albums:reviewed.length,tracks});
