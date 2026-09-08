export const publicReviewColumns='id,title_id,author_name,review,rewatch_meter,rating,published_at';
export const publishReview=(db,payload)=>db.from('public_reviews').upsert(payload,{onConflict:'user_id,title_id'}).select('id').single();
export const readOwnPublication=(db,userId,titleId)=>db.from('public_reviews').select('id,review,rewatch_meter,rating').eq('user_id',userId).eq('title_id',titleId).maybeSingle();
export const removePublication=(db,userId,id)=>db.from('public_reviews').delete().eq('id',id).eq('user_id',userId);
export const listReviews=(db,titleId,page=0)=>db.from('public_reviews').select(publicReviewColumns).eq('title_id',titleId).order('published_at',{ascending:false}).order('id').range(page*20,page*20+19);
export const readPublicReview=(db,titleId,id)=>db.from('public_reviews').select(publicReviewColumns).eq('id',id).eq('title_id',titleId).maybeSingle();
export const searchReviews=(db,query,page=0)=>db.from('public_reviews').select(publicReviewColumns).ilike('review',`%${query.replace(/[\\%_]/g,'\\$&')}%`).order('published_at',{ascending:false}).order('id').range(page*30,page*30+29);
