export function postLayout(mobile, storage) {
  try {
    const saved = storage?.getItem(`rewatch-post-layout-${mobile ? 'mobile' : 'web'}`);
    if (saved === 'list' || saved === 'grid') return saved;
  } catch {}
  return mobile ? 'list' : 'grid';
}
export function currentPostLayout() {
  let storage; try { storage = localStorage; } catch {}
  return postLayout(matchMedia('(max-width: 760px)').matches, storage);
}
export function savePostLayout(value) {
  if (!['list', 'grid'].includes(value)) return;
  localStorage.setItem(`rewatch-post-layout-${matchMedia('(max-width: 760px)').matches ? 'mobile' : 'web'}`, value);
}
export function postLayoutSettings() {
  const layout = currentPostLayout();
  return `<h2>Post layout</h2><p>Mobile starts top to bottom; web starts side by side. Your choice is saved for this screen type on this browser.</p><div class="post-layout-switch" role="group" aria-label="Post layout">${[['list','Top to bottom'],['grid','Side by side']].map(([value,label])=>`<button data-post-layout="${value}" aria-pressed="${layout===value}">${label}</button>`).join('')}</div>`;
}
