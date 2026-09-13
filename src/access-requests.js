export function mountAccessRequests(root,{db,esc,toast,onReviewed=()=>{}}){
 let requests=[];
 root.innerHTML='<section class="access-requests"><div class="section-heading"><h3>Google access requests</h3><button type="button" data-refresh-requests>Refresh requests</button></div><p class="muted small">Joined users include accounts admitted automatically. Open Edit to approve or deny access.</p><div data-request-list role="status">Loading requests…</div></section>';
 const list=root.querySelector('[data-request-list]');
 function openEditor(request,remove=false){
  const dialog=document.createElement('dialog');dialog.className='access-request-editor';
  dialog.innerHTML=`<form class="catalog-form"><button type="button" class="close" aria-label="Close request editor">×</button><h2>${remove?'Delete access request':'Edit access request'}</h2><p><strong>${esc(request.name)}</strong><br>${esc(request.email)}</p>${remove?'<p>This removes the person from Access requests and Subscribers and revokes access. Their journal and reviews are preserved.</p>':`<p>Current status: <strong>${esc(request.joined?'Joined':request.status)}</strong></p>${!request.is_admin?'<label>Decision<select name="decision" required><option value="">Choose a decision</option><option value="approve">Approve access</option><option value="decline">Deny access</option></select></label>':'<p>The owner account cannot be denied.</p>'}`}<p data-error role="status"></p><div class="admin-row-actions"><button type="button" data-cancel>Cancel</button>${remove||!request.is_admin?`<button class="primary" type="submit">${remove?'Delete request':'Save decision'}</button>`:''}</div></form>`;
  root.append(dialog);dialog.querySelector('.close').onclick=dialog.querySelector('[data-cancel]').onclick=()=>dialog.close();dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  dialog.querySelector('form').onsubmit=async e=>{e.preventDefault();const submit=e.submitter;submit.disabled=true;try{
   const decision=new FormData(e.target).get('decision');
   if(!remove&&!['approve','decline'].includes(decision))throw Error('Choose a decision.');
   const {error}=await db.rpc(remove?'delete_access_request':'review_access_request',remove?{target_user:request.user_id}:{target_user:request.user_id,approve:decision==='approve'});
   if(error)throw error;
   dialog.close();await load();await onReviewed();toast(remove?'Request deleted.':decision==='approve'?'Access approved.':'Access denied.');
  }catch(error){dialog.querySelector('[data-error]').textContent=error.message;submit.disabled=false;}};
  dialog.showModal();
 }
 function paint(){list.innerHTML=requests.length?`<div class="subscriber-table-wrap"><table class="subscriber-table"><caption>Google users and access requests</caption><thead><tr><th>User</th><th>Joined / requested</th><th>Status</th><th>Actions</th></tr></thead><tbody>${requests.map((r,i)=>`<tr><td data-label="User"><strong>${esc(r.name)}</strong><small>${esc(r.email)}</small></td><td data-label="Requested">${esc(new Date(r.requested_at).toLocaleDateString())}</td><td data-label="Status">${esc(r.joined?'Joined':r.status)}</td><td data-label="Actions"><div class="admin-row-actions"><button type="button" data-edit-request="${i}" aria-label="Edit access request for ${esc(r.name||r.email)}">Edit</button><button type="button" data-delete-request="${i}" aria-label="Delete access request for ${esc(r.name||r.email)}">Delete</button></div></td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">No access requests yet.</p>';
  list.querySelectorAll('[data-edit-request]').forEach(b=>b.onclick=()=>openEditor(requests[Number(b.dataset.editRequest)]));
  list.querySelectorAll('[data-delete-request]').forEach(b=>b.onclick=()=>openEditor(requests[Number(b.dataset.deleteRequest)],true));
 }
 async function load(){try{const {data,error}=await db.rpc('list_access_requests');if(error)throw error;requests=data||[];paint();}catch{list.textContent='Could not load requests. Use Refresh requests to try again.';}}
 root.querySelector('[data-refresh-requests]').onclick=load;load();
}
