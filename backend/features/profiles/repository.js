const columns='user_id,display_name,bio,discoverable,share_ratings,share_reviews,share_collection';
export const findProfiles=(db,term,page=0)=>db.from('member_profiles').select(columns).ilike('display_name',`%${term.replace(/[\\%_]/g,'\\$&')}%`).order('display_name').order('user_id').range(page*20,page*20+19);
export const ownProfile=(db,id)=>db.from('member_profiles').select(columns).eq('user_id',id).maybeSingle();
export const readProfile=(db,id,page=0)=>db.rpc('read_member_profile',{target_user:id,page_number:page});
export const saveProfile=(db,id,input)=>db.from('member_profiles').upsert({user_id:id,display_name:input.display_name.trim(),bio:input.bio.trim(),discoverable:input.discoverable===true,share_ratings:input.share_ratings===true,share_reviews:input.share_reviews===true,share_collection:input.share_collection===true},{onConflict:'user_id'}).select(columns).single();
