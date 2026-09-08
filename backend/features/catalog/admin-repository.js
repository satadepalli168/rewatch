// Caller permissions are enforced by the Admin-only titles RLS policy.
export async function deleteTitle(db,id){
 const {data,error}=await db.rpc('admin_delete_title',{target_title_id:id});
 if(error)throw error;
 if(!data)throw new Error('Title was not deleted. It may no longer exist or access was denied.');
 return data;
}
