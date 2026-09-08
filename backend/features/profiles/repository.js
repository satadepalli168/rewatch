const columns='user_id,display_name,bio,discoverable,share_ratings,share_reviews,share_collection,username,avatar_url,public_profile,is_verified_creator';
export const findProfiles=(db,term,page=0)=>db.rpc('search_social_profiles',{term:term.slice(0,100),page_number:page});
export const ownProfile=(db,id)=>db.from('member_profiles').select(columns).eq('user_id',id).maybeSingle();
export const readProfile=(db,id,page=0)=>db.rpc('read_member_profile',{target_user:id,page_number:page});
export async function saveProfile(db,id,input){
 const payload={display_name:input.display_name.trim(),username:input.username?.trim().toLowerCase()||null,avatar_url:input.avatar_url?.trim()||'',public_profile:input.public_profile===true,bio:input.bio.trim(),discoverable:input.discoverable===true,share_ratings:input.share_ratings===true,share_reviews:input.share_reviews===true,share_collection:input.share_collection===true};
 const existing=await ownProfile(db,id);if(existing.error)return existing;
 return existing.data?db.from('member_profiles').update(payload).eq('user_id',id).select(columns).single():db.from('member_profiles').insert({user_id:id,...payload}).select(columns).single();
}
