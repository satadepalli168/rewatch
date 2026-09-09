// Bound network waits so a stalled request releases its controls with an error.
export async function fetchWithTimeout(input,init={},timeoutMs=20000,fetcher=fetch){
 const controller=new AbortController(),original=init.signal||input?.signal;
 const abort=()=>controller.abort(original.reason);
 if(original?.aborted)abort();else original?.addEventListener('abort',abort,{once:true});
 const timer=setTimeout(()=>controller.abort(new DOMException('Request timed out. Please try again.','TimeoutError')),timeoutMs);
 try{return await fetcher(input,{...init,signal:controller.signal});}finally{clearTimeout(timer);original?.removeEventListener('abort',abort);}
}
