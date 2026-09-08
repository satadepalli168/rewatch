import {json} from '../backend/shared/http.js';
// Delivery remains disabled until the owner's existing email provider is connected.
// Never accept a client-provided recipient or expose the admin address.
export default async function support(req,res){
 if(req.method!=='POST')return json(res,405,{error:'Use POST.'},{Allow:'POST'});
 return json(res,503,{error:'Support email is being connected.'},{'Cache-Control':'no-store'});
}
