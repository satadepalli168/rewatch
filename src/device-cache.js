// IndexedDB is local to this browser/device; account IDs partition every entry.
const VERSION=1;
let connection;
export const cacheKey=(userId,name)=>JSON.stringify([VERSION,userId,name]);
export const freshCache=(entry,now=Date.now(),maxAge=86400000)=>!!entry&&Number.isFinite(entry.savedAt)&&now>=entry.savedAt&&now-entry.savedAt<maxAge;
function open(){
 if(!globalThis.indexedDB)return Promise.resolve(null);
 if(!connection)connection=new Promise(resolve=>{const timer=setTimeout(()=>resolve(null),1500);const finish=value=>{clearTimeout(timer);resolve(value);};const request=indexedDB.open('rewatch-device-cache',VERSION);request.onupgradeneeded=()=>request.result.createObjectStore('entries');request.onsuccess=()=>finish(request.result);request.onerror=()=>finish(null);request.onblocked=()=>finish(null);});
 return connection;
}
async function operation(mode,key,value){
 try{const db=await open();if(!db)return null;return await new Promise(resolve=>{const transaction=db.transaction('entries',mode),store=transaction.objectStore('entries');const request=mode==='readonly'?store.get(key):store.put(value,key);request.onsuccess=()=>resolve(request.result??true);request.onerror=()=>resolve(null);transaction.onabort=()=>resolve(null);});}catch{return null;}
}
export async function readDeviceCache(userId,name,maxAge){if(!userId)return null;const entry=await operation('readonly',cacheKey(userId,name));return freshCache(entry,Date.now(),maxAge)?entry.value:null;}
export function writeDeviceCache(userId,name,value){if(!userId)return Promise.resolve(null);return operation('readwrite',cacheKey(userId,name),{savedAt:Date.now(),value});}
