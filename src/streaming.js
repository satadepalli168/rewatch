export const streamingServices=[
 {name:'Netflix',pattern:/^netflix(?: standard with ads)?$/i},
 {name:'Amazon Prime',pattern:/^amazon prime video(?: with ads)?$/i},
 {name:'Hotstar',pattern:/^(?:hotstar|disney\+ hotstar|jiohotstar)$/i},
 {name:'Hulu',pattern:/^hulu$/i},
 {name:'ETV Win',pattern:/^etv win$/i},
 {name:'aha',pattern:/^aha$/i},
 {name:'YouTube free',pattern:/^youtube(?: free)?$/i,freeOnly:true},
];
export function matchesService(provider,name){return !!streamingServices.find(s=>s.name===name)?.pattern.test(provider.provider_name||'');}
export function availableOn(movie,service,region){
 if(!service||service==='Any service')return true;
 const offer=movie.providers?.[region];if(!offer)return false;
 const types=service==='YouTube free'?['free','ads']:['flatrate','free','ads'];
 return types.some(type=>(offer[type]||[]).some(p=>matchesService(p,service)));
}
