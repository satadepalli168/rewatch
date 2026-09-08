// Uses the caller's Supabase session. Roles are enforced by database RPCs/RLS.
export const readAccess=db=>db.rpc('get_app_access');
export const updateEnrollment=(db,enabled)=>db.rpc('set_subscriber_enrollment',{enabled});
