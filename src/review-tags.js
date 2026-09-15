const tokenPattern=/(^|[^\p{L}\p{M}\p{N}_@#])([@#][\p{L}\p{M}\p{N}_]+)/gu;
export const mentionHandle=name=>String(name||'').normalize('NFKC').replace(/[^\p{L}\p{M}\p{N}_]/gu,'');
export function reviewTokens(text){return [...String(text||'').matchAll(tokenPattern)].map(m=>({value:m[2],index:m.index+m[1].length}));}
export function matchesReviewToken(text,query){return reviewTokens(text).some(t=>t.value.toLocaleLowerCase()===query.toLocaleLowerCase());}
export function taggedReview(text,escape){
 let html='',offset=0;
 for(const token of reviewTokens(text)){html+=escape(String(text).slice(offset,token.index));html+=`<a class="review-token" href="/review-search?q=${encodeURIComponent(token.value)}">${escape(token.value)}</a>`;offset=token.index+token.value.length;}
 return (html+escape(String(text||'').slice(offset))).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
}
export function peopleForReview(movie={},catalog=[]){
 const people=new Map();
 const add=(name,role,local)=>{if(!name||typeof name!=='string')return;const handle=mentionHandle(name);if(!handle)return;const key=handle.toLocaleLowerCase();if(!people.has(key))people.set(key,{name,handle,role,local});};
 for(const [film,local] of [[movie,true],...catalog.map(m=>[m,false])]){
  for(const name of film.cast||[])add(typeof name==='string'?name:name.name,'Cast',local);
  add(film.director,'Director / creator',local);
  for(const person of film.crew||[])add(typeof person==='string'?person:person.name,person.job||'Crew',local);
  add(film.musicDirector,'Music',local);add(film.composer,'Composer',local);add(film.writer,'Writer',local);
 }
 return [...people.values()];
}
export function activeReviewToken(text,caret){const before=text.slice(0,caret);const match=before.match(/(?:^|[\s(])([@#])([\p{L}\p{M}\p{N}_]*)$/u);return match?{prefix:match[1],query:match[2],start:caret-match[2].length-1,end:caret}:null;}
export function bindReviewTags(area,{movie,catalog=[],reviews=[]}){
 if(!area)return;
 let people=null;
 let tags=null;
 const box=document.createElement('div');box.className='review-suggestions';box.hidden=true;box.id=`review-suggestions-${crypto.randomUUID()}`;box.setAttribute('role','listbox');box.setAttribute('aria-label','Mention and hashtag suggestions');area.after(box);
 const help=document.createElement('p');help.className='small muted review-tag-help';help.textContent='Type @ to mention cast or crew. Can’t find a name? Use #Name or #YourTag. Tags are searchable in Rewatch; they do not notify anyone.';box.after(help);
 area.setAttribute('aria-controls',box.id);area.setAttribute('aria-autocomplete','list');
 let choices=[],selected=0,current=null;
 const close=()=>{box.hidden=true;area.removeAttribute('aria-activedescendant');};
 const insert=value=>{if(!current)return;area.setRangeText(value+' ',current.start,current.end,'end');area.focus();close();area.dispatchEvent(new Event('input',{bubbles:true}));};
 const draw=()=>{box.replaceChildren();choices.forEach((choice,i)=>{const b=document.createElement('button');b.type='button';b.id=`${box.id}-${i}`;b.setAttribute('role','option');b.setAttribute('aria-selected',String(i===selected));b.textContent=choice.label;b.onmousedown=e=>e.preventDefault();b.onclick=()=>insert(choice.value);box.append(b);});box.hidden=!choices.length;if(choices.length)area.setAttribute('aria-activedescendant',`${box.id}-${selected}`);};
 const update=()=>{current=activeReviewToken(area.value,area.selectionStart);if(!current){close();return;}selected=0;const q=current.query.toLocaleLowerCase();
  if(current.prefix==='@'){
   people??=peopleForReview(movie,catalog);
   choices=people.filter(p=>p.handle.toLocaleLowerCase().includes(q)||p.name.toLocaleLowerCase().includes(q)).slice(0,7).map(p=>({label:`${p.name} · ${p.role}${p.local?' · This film':''}`,value:'@'+p.handle}));
   if(!choices.length)choices=[{label:`No matching cast or crew — use #${current.query||'YourTag'}`,value:'#'+(current.query||'YourTag')}];
  }else{choices=(tags??=[...new Set(reviews.flatMap(review=>reviewTokens(review).filter(t=>t.value[0]==='#').map(t=>t.value.slice(1))))]).filter(t=>t.toLocaleLowerCase().startsWith(q)).slice(0,6).map(t=>({label:'#'+t,value:'#'+t}));if(current.query&&!choices.some(c=>c.value.toLocaleLowerCase()==='#'+q))choices.unshift({label:`Use #${current.query}`,value:'#'+current.query});}
  draw();
 };
 area.addEventListener('input',update);area.addEventListener('click',update);
 area.addEventListener('keydown',event=>{if(box.hidden)return;if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();}else if(['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();selected=(selected+(event.key==='ArrowDown'?1:-1)+choices.length)%choices.length;draw();}else if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();insert(choices[selected].value);}});
 area.addEventListener('blur',()=>setTimeout(close,150));
}
