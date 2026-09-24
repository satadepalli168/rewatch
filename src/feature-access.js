export const featureKeys=['storyboard','cuts'];
export const featureRoles=['admin','tester','subscriber'];
// Preview only reduces UI access. It never changes the authenticated user or RPC arguments.
export function canUseFeature(access,key,previewRole=null){
 if(!access?.allowed||!featureKeys.includes(key)||access.features?.[key]!==true)return false;
 if(access.role==='admin'&&previewRole){
  const roles=previewRole==='tester'?['subscriber','tester']:[previewRole];
  return (access.feature_rules?.[key]?.roles||[]).some(role=>roles.includes(role));
 }
 return true;
}
export function protectedMoments(moments=[]){return moments.filter(m=>!['Song','Album'].includes(m.type));}
// Review forms must not create or rewrite protected writing as a side effect.
export function reviewMemoryPatch(previous,memory,allowed){
 if(!allowed||memory==null||memory===(previous.storyboard?.memory||''))return {};
 return {storyboard:{...(previous.storyboard||{}),memory}};
}
export function assertWritingPatch(access,previous,patch){
 if(Object.hasOwn(patch,'storyboard')&&JSON.stringify(previous.storyboard??null)!==JSON.stringify(patch.storyboard??null)&&!canUseFeature(access,'storyboard'))throw Error('Storyboard access is disabled.');
 if(Object.hasOwn(patch,'director_cuts')&&JSON.stringify(protectedMoments(previous.director_cuts))!==JSON.stringify(protectedMoments(patch.director_cuts))&&!canUseFeature(access,'cuts'))throw Error('Director’s Cut access is disabled.');
}
export async function requireFeature(db,key){const {data,error}=await db.rpc('require_feature_access',{feature_key:key});if(error)throw error;if(data!==true)throw Error('Feature access is disabled.');}
