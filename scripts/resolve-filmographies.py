import json,urllib.request,urllib.parse,concurrent.futures
from pathlib import Path
e={}
for line in Path('.env').read_text().splitlines():
 if line.startswith('TMDB_READ_TOKEN='):e['token']=line.split('=',1)[1].strip().strip('\"').strip("'")
scope=json.loads(Path('scripts/filmography-people.json').read_text())
def query(item):
 role,name=item;kind='company' if role=='companies' else 'person'
 req=urllib.request.Request('https://api.themoviedb.org/3/search/'+kind+'?'+urllib.parse.urlencode({'query':name,'language':'en-US','include_adult':'false'}),headers={'Authorization':'Bearer '+e['token']})
 with urllib.request.urlopen(req,timeout=25) as r:d=json.load(r)
 return {'role':role,'query':name,'results':[{'id':p['id'],'name':p['name'],'department':p.get('known_for_department'),'known_for':[m.get('title',m.get('name')) for m in p.get('known_for',[])]} for p in d['results'][:3]]}
cache=json.loads(Path('catalog-import/filmography-people-results.json').read_text()) if Path('catalog-import/filmography-people-results.json').exists() else []
known={(x['role'],x['query']) for x in cache}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:new=list(pool.map(query,[(role,name) for role,names in scope.items() for name in names if (role,name) not in known]))
results=cache+new
Path('catalog-import/filmography-people-results.json').write_text(json.dumps(results,indent=2))
for x in new:print(json.dumps(x))
