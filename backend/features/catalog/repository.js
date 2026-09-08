// One authoritative catalog; personal records store title_id, never title metadata.
export async function loadTitleCatalog(db) {
 const rows=[];
 for(let offset=0;;offset+=1000){
  const {data,error}=await db.from('titles').select('*').is('deleted_at',null).order('id').range(offset,offset+999);
  if(error)throw error;
  rows.push(...data);
  if(data.length<1000)return rows;
 }
}
