// Imports refresh source metadata without replacing admin-uploaded artwork.
export async function upsertCatalogTitle(db,entry){
 const {data:existing,error:readError}=await db.from('titles').select('poster,backdrop').eq('id',entry.id).maybeSingle();
 if(readError)throw readError;
 const value={...entry};
 for(const field of ['poster','backdrop']){
  const current=existing?.[field];
  if(current&&(!value[field]||/^https:\/\//.test(current)))value[field]=current;
 }
 const {error}=await db.from('titles').upsert(value);
 if(error)throw error;
}
