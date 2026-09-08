export const readActivity=(db,userId)=>db.from('events').select('*').eq('user_id',userId).order('created_at',{ascending:false}).limit(5000);
export const writeActivity=(db,userId,event)=>db.from('events').insert({...event,user_id:userId});
