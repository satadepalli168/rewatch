import {featureKeys,featureRoles} from './feature-access.js';
export async function mountFeatureAccess(root,{db,esc,onChange}){
 root.textContent='Loading feature access…';
 const rpc=async(name,args)=>{const {data,error}=await db.rpc(name,args);if(error)throw error;return data;};
 try{
 const [rules,directory]=await Promise.all([rpc('admin_feature_access'),rpc('google_subscriber_directory')]);
 const members=directory.filter(member=>member.user_id&&(member.status==='Joined'||String(member.role).toLowerCase().includes('admin')));
 root.innerHTML=`<h2>Feature access</h2><p>Disabled by default for everyone, including Admin. Testers keep subscriber access and can receive early access; they never receive admin permissions. Selected users must already be members.</p>${featureKeys.map(key=>`<form data-feature="${key}" class="admin-settings-panel"><h3>${key==='cuts'?'Director’s Cut':'Storyboard'}</h3>${featureRoles.map(role=>`<label><input type="checkbox" name="roles" value="${role}" ${rules[key].roles.includes(role)?'checked':''}> ${role}</label>`).join('')}<fieldset><legend>Selected members</legend>${members.map(member=>`<label><input type="checkbox" name="users" value="${esc(member.user_id)}" ${rules[key].users.includes(member.user_id)?'checked':''}> ${esc(member.name||member.email||member.user_id)}</label>`).join('')||'<p>No admitted members.</p>'}</fieldset><button type="submit">Save access</button><p role="status"></p></form>`).join('')}`;
 root.querySelectorAll('form').forEach(form=>form.onsubmit=async event=>{event.preventDefault();const button=form.querySelector('button'),status=form.querySelector('[role=status]');button.disabled=true;try{await rpc('set_feature_access',{feature_key:form.dataset.feature,allowed_roles:[...form.querySelectorAll('[name=roles]:checked')].map(input=>input.value),allowed_users:[...form.querySelectorAll('[name=users]:checked')].map(input=>input.value)});await onChange();status.textContent='Access saved. Existing writing is retained.';}catch(error){status.textContent=error.message;}finally{button.disabled=false;}});
 }catch(error){root.textContent=error.message;}
}
