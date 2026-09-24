// Hydrate titles that were opened via direct film links or release lists
// but are not yet present in the in-memory catalog (first-page load).
export async function ensureCatalogTitle(catalog,id,{db=null,loadTitle=null,canReview=null,refreshLocked=false}={}){
 if(!id)return null;
 let movie=catalog.find(row=>row.id===id)||null;
 const locked=movie&&typeof canReview==='function'&&!canReview(movie);
 if(db&&typeof loadTitle==='function'&&(!movie||(refreshLocked&&locked))){
  const fresh=await loadTitle(db,id);
  if(fresh){
   if(movie)Object.assign(movie,fresh);
   else{catalog.push(fresh);movie=fresh;}
  }
 }
 return catalog.find(row=>row.id===id)||null;
}
