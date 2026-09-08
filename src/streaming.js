export const streamingServices=[
 {name:'Netflix',pattern:/^netflix(?: standard with ads)?$/i},
 {name:'Amazon Prime',pattern:/^amazon prime video(?: with ads)?$/i},
 {name:'Hotstar',regions:['IN'],pattern:/^(?:hotstar|disney\+ hotstar|jiohotstar)$/i},
 {name:'Hulu',regions:['US'],pattern:/^hulu$/i},
 {name:'ETV Win',regions:['IN'],pattern:/^etv win$/i},
 {name:'aha',regions:['IN','US'],pattern:/^aha$/i},
 {name:'YouTube',pattern:/^youtube(?: free)?$/i,freeOnly:true},
];
export function matchesService(provider,name){return !!streamingServices.find(s=>s.name===(name==='YouTube free'?'YouTube':name))?.pattern.test(provider.provider_name||'');}
export function availableOn(movie,service,region){
 if(!service||service==='Any service')return true;
 if(!servicesForRegion(region).some(s=>s.name===(['YouTube','YouTube free'].includes(service)?'YouTube':service)))return false;
 const offer=movie.providers?.[region];if(!offer)return false;
 const types=['YouTube','YouTube free'].includes(service)?['free','ads']:['flatrate','free','ads'];
 return types.some(type=>(offer[type]||[]).some(p=>matchesService(p,service)));
}

export function servicesForRegion(region){return streamingServices.filter(s=>(s.regions||['IN','US']).includes(region));}
