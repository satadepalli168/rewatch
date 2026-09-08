export const adminPages=[['settings','Settings','settings'],['requests','Access requests','user-round'],['subscribers','Subscribers','users'],['creators','Creator verification','badge-check'],['database','Database','database']];
export function adminPage(hash){const page=hash.split('/')[1]||'settings';return adminPages.some(([id])=>id===page)?page:'settings';}
export function adminPageTitle(hash){return adminPages.find(([id])=>id===adminPage(hash))[1];}
