import {createClient} from '@supabase/supabase-js';
const url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const db=url&&key?createClient(url,key):null;
export let user=null;
export let library={}; export let events=[];
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
export async function initialize(){
 if(db){const {data,error}=await db.auth.getSession();if(error)throw error;user=data.session?.user||null;}
 if(user){const results=await Promise.all([db.from('library').select('*').eq('user_id',user.id),db.from('events').select('*').eq('user_id',user.id).order('created_at',{ascending:false}).limit(5000)]);for(const r of results)if(r.error)throw r.error;library=Object.fromEntries(results[0].data.map(r=>[r.title_id,r]));events=results[1].data;}
 else{library=read('rewatch-demo-library',{});events=read('rewatch-demo-events',[]);}
}
export async function save(id,patch){const value={...library[id],...patch,title_id:id};if(user){const {error}=await db.from('library').upsert({...value,user_id:user.id},{onConflict:'user_id,title_id'});if(error)throw error;}else localStorage.setItem('rewatch-demo-library',JSON.stringify({...library,[id]:value}));library[id]=value;}
export async function track(type,id,context={}){const event={id:crypto.randomUUID(),type,title_id:id,context,created_at:new Date().toISOString()};if(user){const {error}=await db.from('events').insert({...event,user_id:user.id});if(error)throw error;}else localStorage.setItem('rewatch-demo-events',JSON.stringify([...events,event]));events.push(event);}
export async function login(){if(!db)throw new Error('Google sign-in will be available once the new Supabase project is connected. You can explore the demo now.');const {error}=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin}});if(error)throw error;}
