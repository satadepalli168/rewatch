import {json} from '../../shared/http.js';
import {parseMusicQuery,discoverMusic} from './service.js';
export function createMusicHandler(discover=discoverMusic){
 return async function musicHandler(req,res){
  if(req.method!=='GET')return json(res,405,{error:'Use GET.'},{Allow:'GET'});
  let query;
  try{query=parseMusicQuery(req.url);}catch(error){return json(res,400,{error:error.message});}
  try{return json(res,200,{items:await discover(query)},{'Cache-Control':'public, s-maxage=300'});}
  catch{return json(res,502,{error:'Music discovery is temporarily unavailable. Try again shortly.'});}
 };
}
export default createMusicHandler();
