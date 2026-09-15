export async function readLibrary(db,userId){
 const rows=[];
 for(let offset=0;;offset+=1000){
  const {data,error}=await db.from('library').select('*').eq('user_id',userId).order('title_id').range(offset,offset+999);
  if(error)return {error};
  rows.push(...data);
  if(data.length<1000)return {data:rows};
 }
}
export const writeLibrary=(db,userId,value)=>db.from('library').upsert({...value,user_id:userId},{onConflict:'user_id,title_id'}).select('review_updated_at').single();
export const enqueueSwipeChoice=(db,titleId,action)=>db.rpc('enqueue_swipe_choice',{target_title:titleId,swipe_action:action});
export const readSwipeQueue=(db,limit=50)=>db.rpc('next_swipe_queue',{limit_count:limit});
