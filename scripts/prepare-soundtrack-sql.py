"""Prepare a reviewable, idempotent Rewatch import from verified Apple album lookups."""
import json
from pathlib import Path
batch=json.loads(Path('catalog-import/soundtrack-batch.json').read_text())
q=lambda x:"'"+str(x or '').replace("'","''")+"'"
lines=['-- Rewatch only: ohgudqjjbloagcztxviz. Apple catalog metadata, 2026-09-08.', '-- Language identifies the soundtrack edition; individual tracks can be multilingual.', 'begin;', 'alter table public.music_catalog add column if not exists title_id text references public.titles(id) on delete set null;', 'create index if not exists music_catalog_title_id_idx on public.music_catalog(title_id);']
count=0
for entry in batch:
 a=entry['album'];film=entry['film_id'];language=entry['language'];album_url=a['collectionViewUrl'];album_id='apple-album-'+str(a['collectionId'])
 def insert(mid,kind,title,creator,url,poster,parent='null'):
  global count
  assert url.startswith('https://')
  lines.append('insert into public.music_catalog(id,kind,title,creator,language,url,poster,album_id,title_id) values ('+','.join([q(mid),q(kind),q(title),q(creator),q(language),q(url),q(poster),parent,q(film)])+') on conflict do nothing;')
  count+=1
 insert(album_id,'album',a['collectionName'],a['artistName'],album_url,a.get('artworkUrl100',''))
 for t in entry['tracks']:
  parent='(select id from public.music_catalog where kind=\'album\' and url='+q(album_url)+' order by id limit 1)'
  insert('apple-song-'+str(t['trackId']),'song',t['trackName'],t['artistName'],t['trackViewUrl'],t.get('artworkUrl100',''),parent)
lines+=['commit;', "select language,kind,count(*) from public.music_catalog where id like 'apple-%' group by language,kind order by language,kind;"]
Path('database/soundtrack-starter-import.sql').write_text('\n'.join(lines)+'\n')
print(f'Prepared {len(batch)} albums and {count-len(batch)} tracks. No database writes performed.')
