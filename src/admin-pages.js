export const adminPages=[['features','Feature access','shield-check'],['settings','Settings','settings'],['requests','Access requests','user-round-check'],['subscribers','Subscribers','users-round'],['creators','Creator verification','shield-check'],['review-titles','Review titles','clapperboard'],['database','Database','database']];
export function adminPage(hash){const page=hash.split('/')[1]||'settings';return adminPages.some(([id])=>id===page)?page:'settings';}
export function adminPageTitle(hash){return adminPages.find(([id])=>id===adminPage(hash))[1];}
