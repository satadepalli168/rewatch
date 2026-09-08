import {profileName} from './profile-components.js';
import {profilePath} from './profile-route.js';
// Enrich a page in one request; only opted-in author identities are returned.
export async function enrichReviewIdentities(root,db){
 const nodes=[...root.querySelectorAll('[data-review-author]')];const ids=nodes.map(n=>n.dataset.reviewAuthor).filter(id=>/^[a-f0-9-]{36}$/i.test(id)).slice(0,30);
 if(!db||!ids.length)return;
 const {data,error}=await db.rpc('review_creator_cards',{review_ids:ids});if(error||!root.isConnected)return;
 for(const p of data||[]){const node=nodes.find(n=>n.dataset.reviewAuthor===p.id);if(node?.isConnected)node.innerHTML=`<a href="${profilePath(p.username)}">${profileName(p)}</a>`;}
}
