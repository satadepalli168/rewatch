export function bindProfileComments(root,{rpc,username,user,allowed,onLogin,esc}){
 root.querySelectorAll('[data-review-comments]').forEach(button=>{
  const panel=button.nextElementSibling;let page=0,busy=false;
  const request=(operation='list',extra={})=>rpc('profile_review_comments',{target_username:username,target_title:button.dataset.reviewComments,operation,page_number:page,...extra});
  async function render(){
   panel.hidden=false;button.setAttribute('aria-expanded','true');panel.textContent='Loading comments…';
   try{const data=await request();if(!panel.isConnected)return;
    panel.innerHTML=`<div class="review-comment-list">${data.rows.map(c=>`<article><strong>${esc(c.display_name||'Rewatch member')}</strong><time>${esc(new Date(c.created_at).toLocaleDateString())}</time><p>${esc(c.body)}</p>${c.can_delete?`<button type="button" data-delete-comment="${esc(c.id)}">Delete</button>`:''}</article>`).join('')||'<p>No comments yet. Start the conversation.</p>'}</div><div class="comment-pages"><button data-prev ${page===0?'disabled':''}>Previous</button><span>${page+1}</span><button data-next ${(page+1)*25>=data.total?'disabled':''}>Next</button></div>${user&&allowed?'<form><label>Leave a comment<textarea name="comment" required maxlength="2000" rows="3" placeholder="Join the conversation…"></textarea></label><button type="submit">Post comment</button></form>':'<button data-login>Sign in to comment</button>'}<p role="status" data-comment-status></p>`;
    panel.querySelector('[data-prev]').onclick=()=>{page--;render();};panel.querySelector('[data-next]').onclick=()=>{page++;render();};
    panel.querySelector('[data-login]')?.addEventListener('click',onLogin);
    const mutate=async(operation,extra)=>{if(busy)return;busy=true;panel.querySelectorAll('button').forEach(b=>b.disabled=true);try{await request(operation,extra);page=0;await render();}catch(e){panel.querySelector('[data-comment-status]').textContent=e.message;panel.querySelectorAll('button').forEach(b=>b.disabled=false);}finally{busy=false;}};
    panel.querySelector('form')?.addEventListener('submit',e=>{e.preventDefault();const body=new FormData(e.currentTarget).get('comment').trim();if(body)mutate('post',{comment_body:body});});
    panel.querySelectorAll('[data-delete-comment]').forEach(b=>b.onclick=()=>mutate('delete',{comment_id:b.dataset.deleteComment}));
   }catch(e){panel.textContent=e.message;}
  }
  button.setAttribute('aria-expanded','false');button.onclick=()=>{if(!panel.hidden){panel.hidden=true;button.setAttribute('aria-expanded','false');}else render();};
 });
}
