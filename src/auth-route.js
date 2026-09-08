// Resolve the entry route only after Supabase has restored the session and access.
export function authEntryRoute(hash,allowed){
 if(!hash||hash==='#'||(allowed&&hash==='#login'))return allowed?'#home':'#login';
 return hash;
}
