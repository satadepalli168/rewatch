// Fetch into a staging value. Never mutate the visible catalog while the user edits.
export function createCatalogRefresh({eligible,load,render,context=()=>'',now=Date.now,interval=300000,onError=()=>{}}) {
 let running=false,lastAttempt=now();
 return async function refresh(){
  if(running||now()-lastAttempt<interval||!eligible())return;
  running=true;lastAttempt=now();const before=context();
  try{const result=await load();if(eligible()&&context()===before)render(result);}catch(error){onError(error);}finally{running=false;}
 };
}
