import {normalizeStoryboard} from './storyboard-data.js';
import {applyTastePatch} from './taste.js';
import {createClient} from '@supabase/supabase-js';
const url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const db=url&&key?createClient(url,key):null;
export let user=null;
export let access={allowed:false,role:'none',subscriber_enrollment:false};
export async function refreshAccess(){if(!db||!user)return access;const {data,error}=await db.rpc('get_app_access');if(error)throw error;access=data;return access;}
export async function setEnrollment(enabled){if(!db||access.role!=='admin')throw new Error('Admin access required.');const {error}=await db.rpc('set_subscriber_enrollment',{enabled});if(error)throw error;await refreshAccess();}

export let library={}; export let events=[];
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
async function loadLibrary(){const rows=[];for(let offset=0;;offset+=1000){const {data,error}=await db.from('library').select('*').eq('user_id',user.id).order('title_id').range(offset,offset+999);if(error)return {error};rows.push(...data);if(data.length<1000)return {data:rows};}}
export async function initialize(){
 if(db){const {data,error}=await db.auth.getSession();if(error)throw error;user=data.session?.user||null;}
 if(user){await refreshAccess();if(!access.allowed)return;const results=await Promise.all([loadLibrary(),db.from('events').select('*').eq('user_id',user.id).order('created_at',{ascending:false}).limit(5000)]);for(const r of results)if(r.error)throw r.error;library=Object.fromEntries(results[0].data.map(r=>[r.title_id,r]));events=results[1].data;}
 else{library=read('rewatch-demo-library',{});events=read('rewatch-demo-events',[]);}
}
export async function save(id,patch){if(user&&!access.allowed)throw new Error('This Google account does not have access.');if(Object.hasOwn(patch,'storyboard'))patch={...patch,storyboard:normalizeStoryboard(patch.storyboard)};const value={...applyTastePatch(library[id]||{},patch),title_id:id};if(user){const {error}=await db.from('library').upsert({...value,user_id:user.id},{onConflict:'user_id,title_id'});if(error)throw error;}else localStorage.setItem('rewatch-demo-library',JSON.stringify({...library,[id]:value}));library[id]=value;}
export async function track(type,id,context={}){if(user&&!access.allowed)throw new Error('This Google account does not have access.');const event={id:crypto.randomUUID(),type,title_id:id,context,created_at:new Date().toISOString()};if(user){const {error}=await db.from('events').insert({...event,user_id:user.id});if(error)throw error;}else localStorage.setItem('rewatch-demo-events',JSON.stringify([...events,event]));events.push(event);}
export async function login(){if(!db)throw new Error('Google sign-in will be available once the new Supabase project is connected.');const {error}=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin,queryParams:{prompt:'select_account'}}});if(error)throw error;}
