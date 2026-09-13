import {languageKey,languageLabel,languageChoices} from './language-names.js';
export async function mountLanguageAccess(root,{db,esc,onChange}){
 root.textContent='Loading language access…';
 try{
 const {data,error}=await db.rpc('get_language_access');if(error)throw error;
 const result=await db.rpc('catalog_languages');if(result.error)throw result.error;
 const choices=languageChoices([...result.data,...data.languages]);
 root.innerHTML=`<h2>Content languages for everyone</h2><p>A title is available when any verified audio language matches. Original, secondary, third and later audio releases all count. Admin can always manage the full catalog.</p><form><label><input name="all" type="checkbox" ${data.all?'checked':''}> Allow all languages (including future additions)</label><fieldset><legend>Allowed audio languages</legend>${choices.map(l=>`<label><input type="checkbox" name="languages" value="${esc(l)}" ${data.languages.some(v=>languageKey(v)===l)?'checked':''}> ${esc(languageLabel(l))}</label>`).join('')}</fieldset><p>Turn off “Allow all” and select nothing to block all titles. Saved entries are retained. Personal language choices narrow these global choices.</p><button type="submit">Save language access</button><p role="status"></p></form>`;
 const form=root.querySelector('form'),all=form.elements.all,fieldset=form.querySelector('fieldset');const update=()=>fieldset.disabled=all.checked;all.onchange=update;update();
 form.onsubmit=async event=>{event.preventDefault();const button=form.querySelector('button'),status=form.querySelector('[role=status]');button.disabled=true;try{const r=await db.rpc('set_language_access',{allow_all:all.checked,allowed_languages:[...form.querySelectorAll('[name=languages]:checked')].map(i=>i.value)});if(r.error)throw r.error;await onChange();status.textContent='Language access saved for everyone. Saved entries retained.';}catch(e){status.textContent=e.message;}finally{button.disabled=false;}};
 }catch(e){root.textContent=e.message;}
}
