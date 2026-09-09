const legacyRoute=/^#(?:home|login|music|upcoming|browse|swipe|library|rewatch|journal|saved|journal-removed|hidden|storyboard|cuts|profile|insights|community|admin|support|film|review|review-search|collection-recommend)(?:[/?]|$)/;
export function cleanRoute(value){
 if(!value||value==='#')return '/home';
 if(value.startsWith('/#'))value=value.slice(1);
 return value.startsWith('#')?'/'+value.slice(1):value.startsWith('/')?value:'/'+value;
}
export function currentRoute(){
 const path=location.pathname.replace(/\/$/,'');
 return path?'#'+path.slice(1)+(/^\/(film|review-search)(\/|$)/.test(path)?location.search:''):'';
}
export function normalizeLegacyRoute(){
 if(legacyRoute.test(location.hash)||location.hash==='#'){const target=cleanRoute(location.hash);history.replaceState(null,'',target+(target.includes('?')?'':location.search));}
}
export function goRoute(value,{replace=false,notify=true}={}){
 const target=cleanRoute(value);
 history[replace?'replaceState':'pushState'](null,'',target);
 if(notify)window.dispatchEvent(new PopStateEvent('popstate'));
}
