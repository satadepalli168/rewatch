import {readDeviceCache,writeDeviceCache} from './device-cache.js';
export async function loadDiscoveryState(db,userId){
 if(!db||!userId)return null;const {data,error}=await db.from('discovery_preferences').select('global_filters,swipe_filters').eq('user_id',userId).maybeSingle();
 return error?readDeviceCache(userId,'discovery-preferences'):data;
}
let pending;
export function saveDiscoveryState(db,userId,globalFilters,swipeFilters,onError){
 if(!userId)return;const state={global_filters:{...globalFilters},swipe_filters:{...swipeFilters}};void writeDeviceCache(userId,'discovery-preferences',state);
 clearTimeout(pending);pending=setTimeout(async()=>{const {error}=await db.from('discovery_preferences').upsert({user_id:userId,...state});if(error)onError?.();},350);
}
export function effectiveFilters(globalFilters,swipeFilters){const result={...globalFilters};for(const [k,v] of Object.entries(swipeFilters))if(v!==''&&v!=null&&!['Any language','Any genre','all'].includes(v))result[k]=v;return result;}
