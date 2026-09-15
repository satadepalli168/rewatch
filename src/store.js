import {assertWritingPatch} from './feature-access.js';
import {readDeviceCache,writeDeviceCache} from './device-cache.js';
import {fetchWithTimeout} from './network.js';
import {commitOptimistic} from './optimistic-save.js';
import {refreshMusicCatalog,hydrateMusicMoment,persistMusicMoments} from '../backend/features/music/catalog.js';
import {readAccess,updateEnrollment} from '../backend/features/auth/repository.js';
import {readLibrary,writeLibrary} from '../backend/features/library/repository.js';
import {readActivity,writeActivity} from '../backend/features/activity/repository.js';
import {normalizeStoryboard} from './storyboard-data.js';
import {applyTastePatch} from './taste.js';
import {createClient} from '@supabase/supabase-js';
const url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const db=url&&key?createClient(url,key,{global:{fetch:fetchWithTimeout}}):null;
export let user=null;
export let access={allowed:false,role:'none',subscriber_enrollment:false};
export async function refreshAccess(){if(!db||!user)return access;const {data,error}=await readAccess(db);if(error)throw error;access=data;return access;}
export async function setEnrollment(enabled){if(!db||access.role!=='admin')throw new Error('Admin access required.');const {error}=await updateEnrollment(db,enabled);if(error)throw error;await refreshAccess();}

export let library={}; export let events=[];
const signalSessionId=crypto.randomUUID();
function recommendationSignal(type,id,context){
 const signals=[],add=(eventType,value=null)=>signals.push({event_type:eventType,session_id:context.session_id||signalSessionId,title_id:id||null,value,position:context.position??null,request_id:context.request_id||null,context});
 if(type==='recommendation'&&context.interaction==='swipe_impression')add('impression');
 if(type==='recommendation'&&context.interaction==='swipe_dwell')add('dwell',context.dwell_ms);
 if(type==='recommendation'&&context.interaction==='request_complete'){add('request');if(context.mood)add('session_mood');}
 if(type==='recommendation_skip')add('skip');
 if(type==='rewatch_saved')add('rewatch');
 if(type==='journal_update'&&context.swipe_action==='interested')add('swipe_interested');
 if(type==='journal_update'&&context.swipe_action==='hide')add('swipe_not_interested');
 if(type==='journal_update'&&context.status==='watchlist')add('watchlist');
 if(type==='journal_update'&&Number(context.rewatch_meter)>0)add('rewatch',Number(context.rewatch_meter));
 if(type==='journal_update'&&Number(context.rating)>0)add('rating',Number(context.rating));
 return signals;
}
export function recordRecommendationSignal(eventType,titleId=null,context={},value=null){
 if(!user||!access.allowed||!db)return;
 const signal={event_type:eventType,session_id:context.session_id||signalSessionId,title_id:titleId,value,position:context.position??null,request_id:context.request_id||null,context};
 void db.rpc('record_recommendation_signal',{signal}).then(()=>{});
}
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
export async function initialize(){
 if(db){const {data,error}=await db.auth.getSession();if(error)throw error;user=data.session?.user||null;}
 if(user){await refreshAccess();if(!access.allowed)return;
 const account=user.id;const cached=await readDeviceCache(account,'library');
 const result=await readLibrary(db,account);
 if(result.error){if(!cached)throw result.error;library=cached;window.dispatchEvent(new CustomEvent('rewatch-load-warning',{detail:'Showing your cached collection. Refresh will retry syncing.'}));}
 else{library=Object.fromEntries(result.data.map(r=>[r.title_id,r]));void writeDeviceCache(account,'library',library);}
 const [activity,music]=await Promise.allSettled([readActivity(db,account),refreshMusicCatalog(db,{userId:account,useCache:true})]);
 events=activity.status==='fulfilled'&&!activity.value.error?activity.value.data:[];
 if(music.status==='fulfilled')for(const entry of Object.values(library))entry.director_cuts=(entry.director_cuts||[]).map(hydrateMusicMoment);
 }
 else{library=read('rewatch-demo-library',{});events=read('rewatch-demo-events',[]);}
}
export async function save(id,patch,{optimistic=false}={}){
 if(user&&!access.allowed)throw new Error('This Google account does not have access.');
 assertWritingPatch(access,library[id]||{},patch);
 if(Object.hasOwn(patch,'storyboard'))patch={...patch,storyboard:normalizeStoryboard(patch.storyboard)};
 const value={...applyTastePatch(library[id]||{},patch),title_id:id};
 const stored=await commitOptimistic({state:library,id,value,optimistic,persist:async()=>{
  if(user){const persisted={...value,director_cuts:await persistMusicMoments(db,value.director_cuts||[])};const {data,error}=await writeLibrary(db,user.id,persisted);if(error)throw error;if(data)value.review_updated_at=data.review_updated_at;value.director_cuts=persisted.director_cuts;}
  else localStorage.setItem('rewatch-demo-library',JSON.stringify({...library,[id]:value}));
  return {...value,director_cuts:(value.director_cuts||[]).map(hydrateMusicMoment)};
 }});
 if(user)void writeDeviceCache(user.id,'library',library);return stored;
}
export async function track(type,id,context={}){if(user&&!access.allowed)throw new Error('This Google account does not have access.');const event={id:crypto.randomUUID(),type,title_id:id,context,created_at:new Date().toISOString()};if(user){const {error}=await writeActivity(db,user.id,event);if(error)throw error;for(const signal of recommendationSignal(type,id,context))recordRecommendationSignal(signal.event_type,signal.title_id,signal.context,signal.value);}else localStorage.setItem('rewatch-demo-events',JSON.stringify([...events,event]));events.push(event);}
export async function login(){
 if(!db)throw new Error('Google sign-in will be available once the new Supabase project is connected.');
 sessionStorage.setItem('rewatch-signing-in','1');
 const overlay=document.createElement('div');overlay.className='auth-loading';overlay.setAttribute('role','status');overlay.setAttribute('aria-live','polite');overlay.innerHTML='<span class="rewatch-loader" aria-hidden="true"><img src="/favicon.svg" width="80" height="80" alt=""></span><h1>Signing into Rewatch…</h1><p>Getting your cinema ready.</p>';document.body.append(overlay);
 try{const {error}=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin,queryParams:{prompt:'select_account'}}});if(error)throw error;}catch(error){sessionStorage.removeItem('rewatch-signing-in');overlay.remove();throw error;}
}
