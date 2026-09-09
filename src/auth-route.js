import {cleanRoute} from './navigation.js';
// Resolve the entry route only after Supabase has restored the session and access.
export function authEntryRoute(hash,allowed){
 if(!hash||hash==='#'||(allowed&&hash==='#login'))return allowed?'#home':'#login';
 return hash;
}

// Only retain local app routes; never allow a stored external redirect.
export function safeSignInReturn(value){
 if(typeof value!=='string'||!value.startsWith('/')||value.startsWith('//')||/[\\\r\n]/.test(value))return '/home';
 const url=new URL(value,'https://rewatch.world');
 if(url.origin!=='https://rewatch.world'||url.pathname==='/login'||['','#','#login','#welcome'].includes(url.hash)&&url.pathname==='/')return '/home';
 const target=url.hash?cleanRoute(url.hash):url.pathname+url.search;
 return target.startsWith('//')?'/home':target;
}

export function shouldRestoreSignIn(pathname){return pathname==='/'||pathname==='/login';}
