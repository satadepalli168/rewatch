export async function commitOptimistic({state,id,value,optimistic=false,persist}){
 const previous=state[id];if(optimistic)state[id]=value;
 try{const stored=await persist();if(!optimistic||state[id]===value)state[id]=stored;return stored;}
 catch(error){if(optimistic&&state[id]===value){if(previous)state[id]=previous;else delete state[id];}throw error;}
}
