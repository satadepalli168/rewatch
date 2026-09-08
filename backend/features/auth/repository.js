// Uses the caller's Supabase session. Roles are enforced by database RPCs/RLS.
export const readAccess=db=>db.rpc('get_app_access');
export const updateEnrollment=(db,enabled)=>db.rpc('set_subscriber_enrollment',{enabled});
export const listTestSubscribers=db=>db.rpc('list_test_subscribers');
export const setTestSubscriber=(db,email,allowed)=>db.rpc('set_test_subscriber',{target_email:email,allowed});

export const listGoogleSubscribers=db=>db.rpc('google_subscriber_directory');
