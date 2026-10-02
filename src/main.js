import {postLayoutSettings,savePostLayout} from './post-layout.js';
import {appGuide,openReleaseGuide,showNewFeatureGuide} from './app-guide.js';
import {openCreateChooser} from './post-controls.js';
import {titleSearchSections,musicSearchSection} from './search-sections.js';
import {languageChoices,languageLabel} from './language-names.js';
import {loadReleaseTitles} from '../backend/features/catalog/repository.js';
import {attachMoodEvidence} from './title-mood-evidence.js';
import {loadDiscoveryState,saveDiscoveryState,effectiveFilters} from './discovery-state.js';
import {loadCandidateBatch,searchCatalogPage} from '../backend/features/catalog/repository.js';
import {readQueue,persistQueue} from './queue-buffer.js';
import {mountFollowingFeed,reviewSlides} from './following-feed.js';
import {QueueBuffer} from './queue-buffer.js';
import './creator-pages.css';
import {mountCreatorPage,parseCreatorRoute} from './creator-pages.js';
import {matchesLanguageAccess,availableAudio,refreshLanguagePolicy,languagePolicy} from './language-access.js';
import {mountLanguageAccess} from './admin-language-access.js';
import {welcomeHtml} from './welcome.js';
import {canUseFeature,requireFeature,reviewMemoryPatch} from './feature-access.js';
import {mountFeatureAccess} from './admin-feature-access.js';
import {mountMemberControls,languageInterests,loadLanguageInterests} from './member-controls.js';
import {openSummaryRecords} from './admin-summary-records.js';
import {adminWelcome} from './admin-welcome.js';
import {bindVideoPlayback,recommendationPreview,heroClip,titleVideoList,mediaPreview} from './title-videos.js';
bindVideoPlayback();
import {ensureProfileSetup} from './profile-onboarding.js';
import {matchesTitleKind} from './title-category.js';
import {sortReleaseRows} from './release-sort.js';
import {posterFrame} from './poster-frame.js';
import {loadTitleById} from '../backend/features/catalog/repository.js';
import {weeklySelection,weekBounds,localDate} from './weekly-selection.js';
import {loadSavedTitles} from '../backend/features/catalog/repository.js';
import {ensureCatalogTitle} from './catalog-resolve.js';
import {discoveryFilterFields,matchesDiscoveryFilters} from './discovery-filters.js';
import {searchMovies} from './movie-search.js';
import {readDeviceCache,writeDeviceCache} from './device-cache.js';
import {backgroundRecommend} from './background-recommendations.js';
import {primaryMoods,secondaryMoods,moodIcon,normalizeMood} from './recommendation/moods.js';
import {hasRecordedTake,recommendationActionLabel,upcomingTitles} from './discovery-presentation.js';
import {mountMusicCollection} from './music-collection.js';
import {upcomingHighlights} from './upcoming-highlights.js';
import {isReleased,canReviewTitle} from './release-eligibility.js';
import {attachSoundtrackCredits} from './soundtrack-credits.js';
import {swipeTaste,diversifyAfterSkip} from './swipe-taste.js';
import {untouchedTitles} from './feed.js';
import {currentRoute,cleanRoute,goRoute,normalizeLegacyRoute} from './navigation.js';
import {adminPages,adminPage,adminPageTitle} from './admin-pages.js';
import {mountRecommendationEvidence} from './admin-recommendation-evidence.js';
import {mountAccessRequests} from './access-requests.js';
import './welcome.css';
import {mountSocialProfile} from './social-profile.js';
import './social-profile.css';
import {showTakeSaving} from './take-saving.js';
import './take-saving.css';
import {parseProfileRoute} from './profile-route.js';
import {mountCreatorAdmin} from './creator-admin.js';
import {installPosterFallbacks} from './poster-fallback.js';
import {reviewQueue,clearRecommendationSelections} from './review-queue.js';
import {titleMetadata} from './title-metadata.js';
import {mountProfileSearch,mountMemberProfile} from './member-profiles.js';
import {mountEpisodes} from './show-episodes.js';
import {personalRating} from './rating.js';
import {rejectRecommendation,hiddenTitleKeys} from './recommendation-feedback.js';
import {mountTestSubscribers} from './test-subscribers.js';
import {refreshMusicCatalog,hydrateMusicMoment,musicCatalog} from '../backend/features/music/catalog.js';
import {authEntryRoute,safeSignInReturn,shouldRestoreSignIn} from './auth-route.js';
import {loadTitleCatalog} from './title-catalog.js';
import {installIconHelp} from './icon-help.js';
import {ratingSlider,bindRatingSlider,parseRating} from './rating.js';
import {bindReviewTags,taggedReview} from './review-tags.js';
import {mountReviewSearch} from './review-search.js';
import {mountCollectionRecommendations} from './collection-recommendations.js';
import {mountPublicCinema,publicRoute} from './public-cinema.js';
import {openStoryShare,promptStoryShare} from './story-share.js';
import {inJournal,removeJournalPatch,journalSavePatch} from './journal.js';
import {mountStoryboard} from './storyboard.js';
import {streamingServices,servicesForRegion,availableOn} from './streaming.js';
import {swipeCatalog,swipeLanguages,swipePatch} from './feed.js';
import {mountAdminCatalog} from './admin-catalog.js';
import {rewatchLevels,momentTypes,normalizeMoment,safeMomentUrl} from './taste.js';
import './style.css';
import './responsive.css';
import './density.css';
import './social-shell.css';
import {mountSupport} from './support.js';
import {createIcons,icons} from './icons.js';
import {catalog as starter,imageUrl} from './catalog.js';
import {recommend} from './recommend.js';
import {db,user,access,setEnrollment,library,events,initialize,refreshAccess,save,track,login,recordRecommendationSignal} from './store.js';
installPosterFallbacks();
normalizeLegacyRoute();
const views=new Set(['support','discover','swipe','library','rewatch','journal','cuts','insights','community','admin','saved','hidden','storyboard','journal-removed','collection-recommend','music','upcoming','browse']);
const viewFromHash=()=>currentRoute()==='#journal'?'library':currentRoute().startsWith('#admin/')?'admin':currentRoute()==='#profile'||currentRoute().startsWith('#profile/')?'profile':currentRoute().startsWith('#review-search')?'review-search':currentRoute().startsWith('#review/')?'review':['#saved','#journal-removed'].includes(currentRoute())?'journal':views.has(currentRoute().slice(1))?currentRoute().slice(1):'discover';
let previewRole=null;
const showAdminUI=()=>access.role==='admin'&&(!previewRole||previewRole==='admin');
const featureAllowed=key=>canUseFeature(access,key,previewRole);
let checkedFeature=null,checkingFeature=null;
let appReady=false,catalogLoading=false;
const pendingActions=new Set();
let homeRequest=null,homePickId=null,lastSwipeSkip=null;
const recommendationSessionId=crypto.randomUUID();
const swipeSessionSeen=new Set();
let swipeExposure=null;
let profileTab='journal',settingsTab='global';
const swipeBuffer=new QueueBuffer();
const releaseCalendars=new Map();
let catalog=db?[]:starter,view=viewFromHash(),query='',searchPage=0,excluded=[];
function navigate(next){goRoute(next==='discover'?'/home':'/'+next);}
let importInfo=null,lastSearchRequest='';
const designPreview=import.meta.env.DEV&&new URLSearchParams(location.search).get('design')==='1';
if(designPreview)catalog=starter;
let filters=clearRecommendationSelections(localStorage.getItem('rewatch-region')||'IN');
let reviewFilters={kind:'all',language:'Any language'},reviewSeen=[];
let candidateCursor='',candidateDone=false,candidateRequest=null,candidateFilterKey='',candidateExpandRequested=null;
const queueFingerprint=()=>JSON.stringify({filters:effectiveFilters(filters,reviewFilters),policy:languagePolicy(),interests:languageInterests(user?.id)});
function persistFilters(){homeRequest=null;homePickId=null;saveDiscoveryState(db,user?.id,filters,reviewFilters,()=>toast('Filters are saved on this device. Cloud sync failed; try again.'));}
let active=null,storyTitle=null,collectionTab='watched',collectionKind='movie',collectionSort='rating';
const app=document.querySelector('#app');
installIconHelp();
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=n=>`<i data-lucide="${n}"></i>`;
const button=(label,action,cls='',ic='')=>`<button class="${cls}" data-action="${action}">${ic?icon(ic):''}${label}</button>`;
const options=(values,value)=>values.map(v=>`<option ${v===value?'selected':''}>${esc(v)}</option>`).join('');
function toast(message){document.querySelector('#toast').textContent=message;document.querySelector('#toast').classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>document.querySelector('#toast').classList.remove('show'),5500);}
function photo(m,wide=false){const path=wide?m.backdrop||m.poster:m.poster;return path?`<img src="${esc(imageUrl(path,wide))}" alt="${wide?'':esc(m.title)+' poster'}" ${wide?'':'loading="lazy"'}>`:`<div class="poster-fallback"><span>${esc(m.title)}</span></div>`;}
function card(m){return `<article class="movie-card">${posterFrame(m,library[m.id],`<button class="poster" data-poster-take="${m.id}" aria-label="Open ${esc(m.title)}">${photo(m)}</button>`,esc)}<a class="card-title" href="/film/${encodeURIComponent(m.id)}">${esc(m.title)}</a><div class="muted small">${editionLabel(m)} · ${esc(m.genres.join(' · ')||'Genres unavailable')}</div></article>`;}
let recentRecommendationIds=[];try{recentRecommendationIds=JSON.parse(sessionStorage.getItem('rewatch-recent-recommendations')||'[]');if(!Array.isArray(recentRecommendationIds))recentRecommendationIds=[];}catch{}
let recommendationState={key:null,catalog:null,picks:[],pending:false,error:null};
function recommendations(){
 if(view==='profile'&&(new URLSearchParams(location.search).get('tab')||profileTab)==='recommend'&&!homeRequest)homeRequest={...filters};
 if(view!=='swipe'&&!homeRequest)return [];
 const params={languagePolicy:languagePolicy(),filters:view==='swipe'?{...clearRecommendationSelections(filters.region),...reviewFilters,language:reviewFilters.language||'Any language',genre:reviewFilters.genre||'Any genre'}:{...homeRequest,kind:filters.kind},library,events,excluded:view==='swipe'?[...excluded,...swipeSessionSeen]:excluded,swipe:view==='swipe',lastSkip:lastSwipeSkip};
 params.ids=preferredTitles(catalog).map(m=>m.id);
 if(view==='swipe'){params.filters=effectiveFilters(filters,reviewFilters);params.filters.swipeStatus=reviewFilters.swipeStatus||'';void fillCandidates(params.filters);}else if(homeRequest)void fillCandidates(params.filters);
 const key=JSON.stringify(params),signature=JSON.stringify({...params,ids:undefined});
 if(recommendationState.key!==key||recommendationState.catalog!==catalog){
  const carry=view==='swipe'?swipeBuffer.visible(catalog,library,params.excluded,params.filters).filter(m=>!swipeSessionSeen.has(m.id)&&preferredTitles([m]).length):recommendationState.signature===signature?recommendationState.picks:[];
  const state={key,signature,catalog,picks:carry,pending:true,error:null};recommendationState=state;
  const requestId=crypto.randomUUID(),requestStarted=performance.now();
  backgroundRecommend(catalog,params).then(picks=>{if(recommendationState!==state)return;if(params.swipe)picks=picks.filter(m=>!swipeSessionSeen.has(m.id));const pinned=carry[0]&&picks.find(m=>m.id===carry[0].id);if(pinned)picks=[pinned,...picks.filter(m=>m.id!==pinned.id)];if(view!=='swipe'&&picks.length){const fresh=picks.filter(m=>!recentRecommendationIds.includes(m.id));const pool=(fresh.length?fresh:picks).slice(0,20);const chosen=pool[Math.floor(Math.random()*pool.length)];picks=[chosen,...picks.filter(m=>m.id!==chosen.id)];homePickId=chosen.id;recentRecommendationIds=[...recentRecommendationIds.filter(id=>id!==chosen.id),chosen.id].slice(-100);try{sessionStorage.setItem('rewatch-recent-recommendations',JSON.stringify(recentRecommendationIds));}catch{}}state.picks=picks;state.pending=false;recordRecommendationSignal('request',picks[0]?.id||null,{placement:view==='swipe'?'swipe':'home',session_id:recommendationSessionId,request_id:requestId,latency_ms:Math.round(performance.now()-requestStarted),cache_hit:!!carry.length,model_version:'content-v1',mood:params.filters.mood||null});if(view==='swipe'){swipeBuffer.replace(picks,params.filters);void persistQueue(db,user?.id,queueFingerprint(),picks);if(picks.length<40)void fillCandidates(params.filters,true);for(const m of picks.slice(0,4)){if(m.poster){const img=new Image();img.src=imageUrl(m.poster);}}}if(['discover','swipe','profile'].includes(view)&&!document.querySelector('dialog[open]'))render();}).catch(error=>{if(recommendationState!==state)return;state.pending=false;state.error=error.message;toast(error.message);if(['discover','swipe','profile'].includes(view)&&!document.querySelector('dialog[open]'))render();});
 }
 const picks=recommendationState.picks;
 if(view==='swipe')return picks;
 const pinned=picks.find(m=>m.id===homePickId);if(pinned)return [pinned,...picks.filter(m=>m.id!==pinned.id)];
 homePickId=picks[0]?.id||null;return picks;
}

let sidebarCollapsed=false;
function render(){
 if(catalog.some(m=>!matchesLanguageAccess(m)))catalog=catalog.filter(m=>matchesLanguageAccess(m));
 document.documentElement.dataset.screen=view;
 document.documentElement.dataset.sidebarCollapsed=String(sidebarCollapsed);
 if(!appReady)return;
 if(!designPreview&&!user&&['','/','/home'].includes(location.pathname)){document.title='Rewatch · Personal Cinemate';app.innerHTML=welcomeHtml;return;}
 if(!designPreview&&(!user||!access.allowed)&&!location.pathname.startsWith('/profile/')&&!publicRoute(currentRoute())){
  if(location.pathname!=='/login'){
   if(currentRoute()!=='#login')sessionStorage.setItem('rewatch-entry-return',safeSignInReturn(location.pathname+location.search));
   history.replaceState(null,'','/login');
  }
  if(location.search||location.hash)history.replaceState(null,'','/login');
  document.documentElement.dataset.screen='login';
  document.title='Sign in | Rewatch - Personal Cinemate';
  document.querySelector('link[rel="canonical"]')?.setAttribute('href','https://rewatch.world/login');
  let robots=document.querySelector('meta[name="robots"]');if(!robots){robots=document.createElement('meta');robots.name='robots';document.head.append(robots);}robots.content='noindex,follow';
  renderLogin();return;
 }
 if(location.pathname==='/login'){
  const destination=safeSignInReturn(sessionStorage.getItem('rewatch-entry-return'));
  sessionStorage.removeItem('rewatch-entry-return');history.replaceState(null,'',destination);view=viewFromHash();
 }

 document.querySelector('link[rel="canonical"]')?.setAttribute('href','https://rewatch.world/');
 document.querySelector('meta[name="robots"]')?.setAttribute('content','index,follow');
 if(location.pathname.startsWith('/profile/')&&parseCreatorRoute(location.pathname,location.search)){app.innerHTML='<div id="creator-page-root"></div>';mountCreatorPage(app.firstElementChild,{db,user});mountRouteNavigation();return;}
 if(location.pathname.startsWith('/profile/')){app.innerHTML='<div id="social-profile-root"></div>';mountSocialProfile(app.firstElementChild,{db,user,allowed:access.allowed,onLogin:()=>{location.href='/login';},toast,onSignal:recordRecommendationSignal});mountRouteNavigation();return;}
 const entryHash=publicRoute(currentRoute())?currentRoute():authEntryRoute(currentRoute(),!!user&&access.allowed);
 if(entryHash!==currentRoute()){goRoute(entryHash,{replace:true,notify:false});view=viewFromHash();}
 if(currentRoute()!=='#login'&&publicRoute(currentRoute())&&!catalogLoading){mountPublicCinema(app,{db,catalog:preferredTitles(catalog),user,allowed:!!user&&access.allowed,library,save,login,esc,toast,onShare:shareStory,onWrite:openReview,onManage:openRecommendation,onTitle:movie=>{if(!catalog.some(m=>m.id===movie.id))catalog.push(movie);else Object.assign(catalog.find(m=>m.id===movie.id),movie);},onInteraction:(type,id,context)=>{track('recommendation',id,{...context,placement:'browse',interaction:type}).catch(()=>{});},globalFilters:filters,onRecommend:titles=>backgroundRecommend([...new Map([...catalog,...titles].map(m=>[m.id,m])).values()],{ids:preferredTitles(titles).map(m=>m.id),filters,library,events,excluded:[]})});mountRouteNavigation();return;}
 if(currentRoute()==='#login'||(!designPreview&&(!user||!access.allowed))){document.title='Login | Rewatch - Personal Cinemate';renderLogin();return;}
 if(view==='review'){let id;try{id=decodeURIComponent(currentRoute().slice('#review/'.length));}catch{toast('That title link is invalid.');}goRoute('/browse',{replace:true,notify:false});view='browse';render();if(id)openTitleStatus(id);return;}
 document.title=`${view==='discover'?'Home':'Your cinema'} | Rewatch - Personal Cinemate`;
 if(view==='admin'&&(access.role!=='admin'||previewRole&&previewRole!=='admin')){view='discover';}
 if(['storyboard','cuts'].includes(view)){
  if(!featureAllowed(view)){app.innerHTML='<main><h1>Feature unavailable</h1><p>Access is disabled. Your existing writing is preserved.</p><a href="/home">Back to Home</a></main>';return;}
  if(checkedFeature!==view){const target=view;app.innerHTML='<main role="status">Checking feature access…</main>';if(checkingFeature!==target){checkingFeature=target;requireFeature(db,target).then(()=>{if(view===target){checkedFeature=target;render();}}).catch(()=>{if(view===target){app.innerHTML='<main><h1>Feature unavailable</h1><a href="/home">Back to Home</a></main>';}}).finally(()=>{checkingFeature=null;});}return;}
 }else checkedFeature=null;
 const picks=['discover','swipe','profile'].includes(view)&&!catalogLoading&&!query?recommendations():[];active=picks[0]||null;
 // Keep navigation, footer, and the current image mounted during background ranking.
 const mountedSwipe=app.querySelector('#swipe-card');
 if(view==='swipe'&&!query&&active&&mountedSwipe&&!document.querySelector('dialog[open]')){
  if(mountedSwipe.querySelector('[data-detail]')?.dataset.detail!==active.id){app.querySelector('.swipe-stage').innerHTML=swipeHero(active);createIcons({icons});bind();}
  return;
 }
 const name=user?.user_metadata?.given_name||user?.user_metadata?.full_name?.split(' ')[0]||'cinephile';
 app.innerHTML=`<aside class="sidebar"><button class="mobile-menu-toggle" data-action="mobile-menu" aria-label="Open navigation menu">${icon('menu')}</button><button class="menu-toggle" data-action="toggle-menu" aria-label="${document.documentElement.dataset.sidebarCollapsed==='true'?'Show menu':'Hide menu'}" aria-expanded="${document.documentElement.dataset.sidebarCollapsed!=='true'}">${icon(document.documentElement.dataset.sidebarCollapsed==='true'?'arrow-right':'arrow-left')}</button><a class="brand" href="/" aria-label="Rewatch home"><span class="brand-icon">${icon('rotate-ccw')}</span>rewatch<span class="brand-dot">.</span></a><span class="brand-caption">PERSONAL CINEMATE</span>${access.role==='admin'?`<label>Preview as role<select id="preview-role"><option value="">Actual role</option>${['admin','tester','subscriber'].map(role=>`<option value="${role}" ${previewRole===role?'selected':''}>${role}</option>`).join('')}</select></label>${previewRole?'<p class="small">UI preview only · your account and permissions are unchanged.</p>':''}${showAdminUI()?`<div class="role-switch"><button data-view="discover" aria-label="Subscriber">${icon('house')}<span>Subscriber</span></button><button data-view="admin" aria-label="Admin">${icon('user-round')}<span>Admin</span></button></div>`:''}`:''}<div class="nav-group-label">${view==='admin'?'ADMIN CONSOLE':'YOUR WORLD OF CINEMA'}</div><nav>${(view==='admin'?adminPages.map(([id,label,icon])=>['admin/'+id,label,icon]):[['discover','Home','house'],['swipe','Swipe','gallery-horizontal-end'],['browse','Search','search'],['profile?tab=journal','My journal','notebook-pen'],['profile?tab=posts','Posts','message-square'],['profile?tab=reviews','Reviews','message-square'],['profile?tab=rewatch','Rewatch','repeat-2'],['profile?tab=moments','Moments','heart'],['profile?tab=recommend','Recommend','sparkles'],['profile?tab=settings','Settings','settings'],['profile?tab=profile','Profile','user-round']]).filter(([v])=>!['storyboard','cuts'].includes(v)||featureAllowed(v)).map(([v,l,i])=>`<button data-view="${v}" aria-label="${l}" class="nav-item ${(view===v||view==='profile'&&v==='profile?tab='+(new URLSearchParams(location.search).get('tab')||'profile')||view==='admin'&&v==='admin/'+adminPage(currentRoute()))?'selected':''}">${v.startsWith('profile')&&l==='Profile'?`<span class="profile-nav-avatar">${esc(name[0].toUpperCase())}</span>`:icon(i)}<span>${l}</span>${v==='rewatch'?`<span class="nav-count">${Object.values(library).filter(v=>v.rewatch).length}</span>`:''}</button>`).join('')}</nav><button class="nav-item" data-create-vibe>${icon('plus')}<span>Create</span></button><div class="sidebar-bottom"><div class="cinema-note">${icon('clapperboard')}<p>Some stories deserve<br>another watch.</p><span>Find yours.</span></div><button class="nav-item" data-view="support">${icon('message-square')}<span>Support</span></button>${button('Switch theme','theme','nav-item','sun-moon')}${button(user?'Log out':'Continue with Google',user?'logout':'login','nav-item',user?'log-out':'log-in')}<div class="mode">${user?'Your personal cinema space':'Demo · saved on this device'}</div></div></aside><div class="workspace"><header class="topbar">${access.role==='admin'&&previewRole&&previewRole!=='admin'?'<button class="return-admin" data-action="return-admin">Back to admin</button>':''}<a class="header-brand" href="/home" aria-label="Rewatch home"><img src="/favicon.svg" alt="" width="30" height="30"><span>rewatch.</span></a><label class="search">${icon('search')}<input id="search" type="search" placeholder="Films, people, @mentions, #tags…" value="${esc(query)}" aria-label="Search films, shows, profiles, creators and cast"></label><button class="refresh-catalog" data-action="refresh" aria-label="Refresh catalog and journal" title="Refresh catalog and journal">${icon('rotate-ccw')}</button><button class="theme-mobile" data-action="theme" aria-label="Switch theme">${icon('sun-moon')}</button><div id="header-notifications"></div></header><main>${catalogLoading&&['discover','swipe','browse','library','upcoming','rewatch','journal','collection-recommend','music'].includes(view)?'<section class="catalog-loading-stage" aria-busy="true"><div class="catalog-loading-card" role="status" aria-live="polite"><span class="rewatch-loader" aria-hidden="true"><img src="/favicon.svg" width="80" height="80" alt=""></span><h2>Your next story is loading…</h2><p>Grab some popcorn while we get your titles ready!</p></div></section>':view==='review-search'||/^[@#]/.test(query)?'<div id="review-search-root"></div>':query?searchView():view==='support'?'<div id="support-root"></div>':view==='profile'?profileHub(name,picks):view==='upcoming'?'<a class="collection-back" href="/home">← Home</a><h1>Upcoming titles</h1><section id="weekly-releases" class="weekly-releases upcoming-page"></section>':view==='music'?'<a href="/journal">← Journal</a><div id="music-collection-root"></div>':view==='collection-recommend'?'<div id="collection-recommend-root"></div>':view==='browse'?'<div id="browse-films-root"></div>':view==='admin'?adminView():view==='storyboard'?'<div id="storyboard-root"></div>':view==='swipe'?swipeView(picks):view==='discover'?homeFeed(name):view==='insights'?insights():view==='community'?community():view==='cuts'?cutsView():view==='hidden'?feedList():collection()}</main><footer><span>Made for the way you feel.</span><a class="support-link" href="/support">Email support</a><a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer">Catalog: TMDB</a><span>This product uses the TMDB API but is not endorsed or certified by TMDB.</span></footer></div><nav class="mobile-nav">${[['discover','Home','house'],['swipe','Swipe','gallery-horizontal-end'],['create-vibe','Create','plus'],['browse','Search','search'],['profile','Profile','user-round']].filter(([v])=>!['storyboard','cuts'].includes(v)||featureAllowed(v)).map(([v,l,i])=>`<button ${v==='create-vibe'?'data-create-vibe aria-label="Create"':`data-view="${v}"`} class="${view===v?'selected':''}">${v==='profile'?`<span class="profile-nav-avatar">${esc(name[0].toUpperCase())}</span>`:icon(i)}<span>${l}</span></button>`).join('')}</nav><dialog id="detail"></dialog><dialog id="recommendation-popup" aria-labelledby="recommendation-heading"></dialog>`;
 mountMemberControls(app.querySelector('#header-notifications'),{db,user,allowed:access.allowed,catalog,esc,toast,mode:'notifications',onChange:()=>{}});
 mountMemberControls(app.querySelector('#profile-filter-controls'),{mode:'languages',db,user,allowed:access.allowed,catalog,esc,toast,onChange:()=>{recommendationState.key=null;render();}});
 createIcons({icons});app.querySelectorAll('.sidebar button,.sidebar a').forEach(b=>{if(!b.hasAttribute('aria-label'))b.setAttribute('aria-label',b.textContent.trim());});bind();

}
function streamingFilters(){return `<div class="filter-row streaming-filters"><label>Streaming country<select data-filter="region"><option value="IN" ${filters.region==='IN'?'selected':''}>India</option><option value="US" ${filters.region==='US'?'selected':''}>United States</option></select></label><label>Watch on<select data-filter="service">${options(['Any service',...servicesForRegion(filters.region).map(s=>s.name)],filters.service)}</select></label><span class="small muted">Availability: <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a> via TMDB. ${catalog.some(m=>Object.keys(m.providers||{}).length)?'Only confirmed listings match a service filter.':'Streaming availability has not been imported yet.'}</span></div>`;}
function preferredTitles(titles){return titles.filter(m=>matchesLanguageAccess(m,languageInterests(user?.id))&&matchesDiscoveryFilters(m,filters)&&matchesTitleKind(m,filters.kind)&&availableOn(m,filters.service,filters.region));}
let upcomingLanguage="All",upcomingLimit=48;
const releaseSort={weekly:{key:'year',direction:1},upcoming:{key:'year',direction:1}};
function releaseSortLinks(section){const state=releaseSort[section];return `<nav class="release-sort" aria-label="Sort ${section} releases">${[['title','Title'],['year','Release year']].map(([key,label])=>`<button type="button" data-release-sort="${section}:${key}" aria-pressed="${state.key===key}">${label}${state.key===key?(state.direction===1?' ↑':' ↓'):''}</button>`).join('')}</nav>`;}
function bindReleaseSort(root){root.querySelectorAll('[data-release-sort]').forEach(b=>b.onclick=()=>{const [section,key]=b.dataset.releaseSort.split(':'),state=releaseSort[section];state.direction=state.key===key?-state.direction:1;state.key=key;mountWeeklyReleases(root);});}

function upcomingPreview(all=false){
 const titles=sortReleaseRows(preferredTitles(upcomingTitles(catalog,upcomingHighlights)).filter(m=>!all||upcomingLanguage==="All"||m.language===upcomingLanguage),releaseSort.upcoming),visible=titles.slice(0,all?upcomingLimit:8);
 return `<div class="section-heading release-section-heading"><div class="release-heading-controls"><h2>Upcoming releases</h2>${releaseSortLinks('upcoming')}</div>${!all?'<a class="upcoming-view-all" href="/upcoming">View all →</a>':''}</div><p class="muted small">Coming soon and notable announcements. Previews open for reviews on release or when approved by an admin. Dates can change.</p>${all?`<label>Language<select data-upcoming-language>${["All","English","Telugu","Hindi","Malayalam","Tamil"].map(l=>`<option ${l===upcomingLanguage?"selected":""}>${l}</option>`).join("")}</select></label>`:""}<div class="weekly-release-grid ${all?'upcoming-full-grid':''}">${visible.map(m=>`<article>${posterFrame(m,library[m.id],`<a class="poster" href="/film/${encodeURIComponent(m.id)}?preview=1" aria-label="Preview ${esc(m.title)}">${photo(m)}</a>`,esc)}<h3><a href="/film/${encodeURIComponent(m.id)}?preview=1">${esc(m.title)}</a></h3>${m.event_label?`<p class="small muted">${esc(m.event_label)}</p>`:''}<p>${esc(m.display_date||m.release_date||'Date to be announced')}</p><p class="muted small">${esc(m.creator||m.language||'')}</p></article>`).join('')||'<p>No upcoming titles announced yet.</p>'}</div>${all&&titles.length>upcomingLimit?'<button data-upcoming-more>Show more</button>':''}`;
}
const releaseTitleLoads=new Map();
async function mountWeeklyReleases(root){
 if(db&&user&&access.allowed){
  const start=weekBounds()[0],end=new Date();end.setMonth(end.getMonth()+6);
  if(!releaseTitleLoads.has(start))releaseTitleLoads.set(start,loadReleaseTitles(db,start,localDate(end)).then(rows=>{catalog=[...new Map([...catalog,...rows].map(m=>[m.id,m])).values()];}).catch(error=>{releaseTitleLoads.delete(start);throw error;}));
  try{await releaseTitleLoads.get(start);}catch{toast('Release dates could not refresh. Showing saved titles.');}
  if(!root.isConnected)return;
 }

 const region=filters.region||'IN',key=region+new Date().toDateString();
 const all=view==='upcoming';
 root.innerHTML='<div data-weekly-live><h3>This week’s releases</h3><p class="muted">Checking release dates…</p></div><section class="upcoming-announcements">'+upcomingPreview(all)+'</section>';const live=root.querySelector('[data-weekly-live]');root.querySelectorAll('[data-release-title]').forEach(b=>b.onclick=()=>openTitleStatus(b.dataset.releaseTitle));root.querySelector('[data-upcoming-language]')?.addEventListener('change',e=>{upcomingLanguage=e.target.value;upcomingLimit=48;mountWeeklyReleases(root);});root.querySelector('[data-upcoming-more]')?.addEventListener('click',()=>{upcomingLimit+=48;mountWeeklyReleases(root);});root.querySelector('.upcoming-view-all')?.addEventListener('click',e=>{e.preventDefault();navigate('upcoming');});
 const paintWeekly=data=>{
 const hidden=hiddenTitleKeys(catalog,library);
 const publicRows=sortReleaseRows(weeklySelection(preferredTitles(catalog),data.rows),releaseSort.weekly);
 live.innerHTML='<div class="release-heading-controls"><h3>This week’s releases</h3>'+releaseSortLinks('weekly')+'</div><p class="muted small">'+esc(region==='IN'?'India':'United States')+' · Premiere, theatre and digital dates. Digital may include rental or purchase; subscription OTT dates are not confirmed.</p><div class="weekly-release-grid">'+publicRows.filter(r=>!hidden.has((r.kind||'movie')+':'+r.tmdb_id)).slice(0,all?publicRows.length:8).map(r=>{const movie=catalog.find(m=>m.id===r.id||(m.kind===(r.kind||'movie')&&m.tmdb_id===r.tmdb_id)),released=movie&&canReviewTitle({...movie,premiere_date:movie.premiere_date||r.premiere_date});return '<article>'+ posterFrame(movie,library[movie.id],'<a class="poster" href="/film/'+encodeURIComponent(movie.id)+'?preview=1">'+photo(movie)+'</a>',esc)+'<h3>'+esc(r.title)+'</h3><p>'+r.events.map(e=>esc(e.type+' · '+e.date)).join('<br>')+'</p>'+''+'</article>';}).join('')+'</div>'+(publicRows.length?'':'<p>No verified releases listed for this week.</p>')+(data.partial?'<p class="muted small">Showing saved release dates. Live updates are temporarily unavailable.</p>':'');
 root.querySelectorAll('[data-release-title]').forEach(b=>b.onclick=()=>openTitleStatus(b.dataset.releaseTitle));
 bindReleaseSort(root);};paintWeekly({rows:[]});
 try{
 let data=releaseCalendars.get(key);if(!data){const response=await fetch('/api/releases?region='+region).catch(()=>({ok:false}));data=response.ok?await response.json():{rows:[],partial:true};if(!data.partial)releaseCalendars.set(key,data);}
 if(!root.isConnected)return;
 paintWeekly(data);
 // Verified regional premieres can unlock an existing master title before its official date.
 let changed=false;const premieres=new Map(data.rows.filter(r=>r.premiere_date).map(r=>[r.tmdb_id,r.premiere_date]));for(const m of catalog){const date=m.kind==='movie'?premieres.get(m.tmdb_id)||null:null;if(date&&!m.premiere_date){m.premiere_date=date;changed=true;}}
 if(changed&&homeRequest)render();
 }catch{if(root.isConnected)paintWeekly({rows:[]});}
}
function discover(name,picks){const entries=preferredTitles(catalog).filter(m=>inJournal(library[m.id]));const highlyRated=entries.filter(m=>m.kind==='movie'&&library[m.id].rating>=4&&library[m.id].status!=='never').sort((a,b)=>library[b.id].rating-library[a.id].rating||a.title.localeCompare(b.title));return `<div class="welcome"><div><div class="eyebrow">YOUR PERSONAL CINEMATE</div><h1>Hey ${esc(name)}, <span>welcome back.</span></h1><p class="muted">Tell us your mood. Find the right story for right now.</p></div></div>${recommendationFilters()}<div class="section-heading"><h2>Tonight’s main character? <em>You.</em></h2><div class="segmented">${[['all','All'],['movie','Movies'],['tv','Shows'],['anime','Anime']].map(([v,l])=>`<button data-kind="${v}" class="${filters.kind===v?'on':''}">${l}</button>`).join('')}</div></div>${!homeRequest?'<div class="empty"><h2>What fits your hour?</h2><p>Set your preferences above, then select Find my movie.</p></div>':recommendationState.pending?'<div class="empty" role="status">Finding your movie…</div>':recommendationState.error?`<div class="empty" role="alert"><h2>Couldn’t load your recommendation</h2><p>${esc(recommendationState.error)}</p><button data-action="recommend">Try again</button></div>`:picks.length?hero(picks[0])+(picks.length<3?'<p class="muted small">Limited matches for these selections. Your filters are still applied; broaden a selected language, genre, service, or time limit to explore more.</p>':''):'<div class="empty"><h2>No match for this moment yet.</h2><p>Try another language, genre, or time limit.</p><button data-action="reset">Reset filters</button></div>'}<section class="collection-entry explore-entry"><div><h2>Explore or share your take</h2><p class="muted">Browse to find a film. Swipe to shape your recommendations and share your take.</p></div><div class="explore-actions"><button data-view="swipe">Swipe</button><button data-view="browse">Browse Movies</button></div></section><div class="collection-status-tabs"><button data-view="library">${entries.length} in your collection</button><button data-view="journal">${entries.filter(m=>library[m.id].rating>0).length} rated</button><button data-view="rewatch">${entries.filter(m=>library[m.id].rewatch).length} rewatches</button></div><div class="section-heading"><h2>Your highest-rated movies</h2><button data-view="library">View collection</button></div>${highlyRated.length?`<div class="movie-grid">${highlyRated.slice(0,6).map(card).join('')}</div>`:'<div class="empty"><p>Your movies rated 4 stars or higher will appear here.</p><button data-view="swipe">Find a movie</button></div>'}<section id="weekly-releases" class="weekly-releases" aria-label="This week’s releases"></section>`;}
let linkedMoodTags=null;
async function openRecommendationFilters(){
 if(db&&user&&access.allowed){try{const {data,error}=await db.rpc('catalog_moods');if(!error)linkedMoodTags=data||[];}catch{linkedMoodTags=null;}}
 const linked=new Set((linkedMoodTags||catalog.flatMap(m=>m.moods||[])).map(normalizeMood));
 if(filters.mood&&!linked.has(normalizeMood(filters.mood)))filters.mood='';
 const d=document.createElement('dialog');d.className='recommend-filter-dialog';d.setAttribute('aria-label','Recommendation filters');d.innerHTML='<button class="close" aria-label="Close filters">×</button>'+recommendationFilters();document.body.append(d);createIcons({icons});
 let draft={...filters};
 d.querySelector('.close').onclick=()=>d.close();d.addEventListener('close',()=>{d.remove();render();},{once:true});
 d.querySelectorAll('[data-mood]').forEach(b=>b.onclick=()=>{draft.mood=draft.mood===b.dataset.mood?'':b.dataset.mood;d.querySelectorAll('[data-mood]').forEach(x=>{x.classList.toggle('active',x.dataset.mood===draft.mood);x.setAttribute('aria-pressed',String(x.dataset.mood===draft.mood));});});
 d.querySelectorAll('[data-filter]').forEach(el=>el.onchange=()=>{draft[el.dataset.filter]=el.value;if(el.dataset.filter==='region'){draft.service='Any service';d.querySelector('[data-filter="service"]').innerHTML=options(['Any service',...servicesForRegion(draft.region).map(s=>s.name)],draft.service);}});
 const apply=()=>{filters=draft;persistFilters();homeRequest={...filters};excluded=[];homePickId=null;d.close();};
 d.querySelector('[data-action="recommend"]').onclick=apply;
 d.querySelector('[data-action="clear-home"]').onclick=()=>{draft=clearRecommendationSelections(filters.region);apply();};d.showModal();
}
function recommendationFilters(){const linked=new Set((linkedMoodTags||catalog.flatMap(m=>m.moods||[])).map(normalizeMood));const primary=primaryMoods.filter(m=>linked.has(m)),secondary=secondaryMoods.filter(m=>linked.has(m));return `<section class="mood-panel"><div class="panel-heading"><h2>${icon('sliders-horizontal')} Set the scene</h2><span class="muted small">A recommendation that feels like you</span><button type="button" data-action="clear-home">Clear selections</button></div><div class="moods">${primary.map(m=>`<button class="mood ${normalizeMood(filters.mood)===m?'active':''}" aria-pressed="${normalizeMood(filters.mood)===m}" data-mood="${m}">${icon(moodIcon(m))}${m}</button>`).join('')}</div>${secondary.length?`<details class="more-moods" ${secondary.includes(normalizeMood(filters.mood))?'open':''}><summary>More moods</summary><div class="moods">${secondary.map(m=>`<button class="mood ${normalizeMood(filters.mood)===m?'active':''}" aria-pressed="${normalizeMood(filters.mood)===m}" data-mood="${m}">${icon(moodIcon(m))}${m}</button>`).join('')}</div></details>`:''}<div class="filter-row"><label>Genre<select data-filter="genre">${options(['Any genre',...new Set(catalog.flatMap(m=>m.genres))],filters.genre)}</select></label><label>Language<select data-filter="language">${options(['Any language',...languageChoices([...swipeLanguages,...catalog.flatMap(availableAudio)]).map(languageLabel)],filters.language)}</select></label><label>Watching with<select data-filter="company">${options(['Any company','Alone','Family','Friends','Partner'],filters.company)}</select></label><label>Time available<select data-filter="time"><option value="">Any time</option>${[[30,'30 minutes'],[90,'90 minutes'],[120,'2 hours'],[180,'3 hours']].map(([v,l])=>`<option value="${v}" ${filters.time===String(v)?'selected':''}>${l}</option>`).join('')}</select></label>${button('Find my movie','recommend','primary','sparkles')}</div>${streamingFilters()}<details class="more-context"><summary>More about your moment</summary><div class="filter-row"><label>Environment<select data-filter="environment">${options(['Any environment','Cozy indoors','On the move','Outdoors'],filters.environment)}</select></label><label>Occasion<select data-filter="holiday">${options(['Any occasion','Regular day','Holiday'],filters.holiday)}</select></label></div></details></section>`;}
function relatedPicks(picks){return `<div class="section-heading"><div><h2>A little more your kind of cinema</h2><p class="muted small">New discoveries. Future comfort watches.</p></div></div><div class="movie-grid">${picks.slice(1,7).map(card).join('')}</div><section class="rewatch-banner"><div class="circle-repeat">${icon('repeat-2')}</div><div><div class="eyebrow">SOME THINGS GET BETTER THE SECOND TIME</div><h2>Your favorites are always worth another watch.</h2><p class="muted">Keep the stories you’d come back to, all in one place.</p></div><button data-view="rewatch">Your rewatch list ${icon('arrow-up-right')}</button></section>`;}
function swipeView(picks){return `<section class="swipe-experience"><a class="swipe-settings-link" href="/profile?tab=settings&panel=swipe" aria-label="Swipe filters">${icon('sliders-horizontal')}</a><div class="swipe-stage">${recommendationState.pending&&!picks.length?'<div class="empty" role="status"><h2>Finding your next film…</h2><p>You can keep using the menu while we match your taste.</p></div>':picks.length?swipeHero(picks[0]):'<div class="empty"><h2>Your takes are up to date.</h2><p>Try another language, or browse to edit an existing review.</p></div>'}</div>${picks.length?`<div class="swipe-controls friendly-controls"><button data-action="next" aria-label="Not interested — swipe left">${icon('arrow-left')}<span>Not interested</span></button><button class="your-take-action" data-action="take" aria-label="Your Take">${icon('popcorn')}<span>Your Take</span></button><button class="primary" data-action="interested-next" aria-label="Interested — swipe right">${icon('arrow-right')}<span>Interested</span></button></div>`:''}</section>`;}

function feedList(){const hidden=view==='hidden',titles=catalog.filter(m=>hidden?library[m.id]?.feed_hidden:library[m.id]?.saved);return `<div class="collection-tabs"><button data-view="browse">Browse films</button><button data-view="music">Music</button><button data-view="hidden">Hidden titles</button><button data-view="swipe">Swipe movies</button></div><div class="eyebrow">YOUR CHOICES, REMEMBERED</div><h1>${hidden?'Off your feed.':'Saved for a good moment.'}</h1><p class="muted">${hidden?'These titles stay out of recommendations until you restore them.':'Movies you saved stay here. They can return to recommendations after 24 hours.'}</p>${titles.length?`<div class="movie-grid">${titles.map(m=>`<div>${card(m)}<p class="small muted">${library[m.id].feed_hidden?'Hidden from recommendations':library[m.id].recommend_after&&Date.parse(library[m.id].recommend_after)>Date.now()?`Eligible again ${esc(new Date(library[m.id].recommend_after).toLocaleString())}`:'Ready for a recommendation'}</p><button data-feed-id="${esc(m.id)}" data-feed-change="${hidden?'restore':'unsave'}">${hidden?'Allow recommendations':'Remove from saved'}</button></div>`).join('')}</div>`:'<div class="empty"><p>No titles here yet.</p><button data-view="swipe">Find your next movie</button></div>'}`;}


function editionLabel(m){return `${esc(m.language)} · ${m.edition_type==='dubbed'?`Dubbed (original: ${esc(m.original_language||'unknown')})`:'Original'}`;}
function languageInfo(m){return `<p class="small muted">${editionLabel(m)}<br>Available languages: ${availableAudio(m).map(languageLabel).map(esc).join(' · ')||'Unknown'}</p>`;}
function swipeHero(m){return `<article class="swipe-film" id="swipe-card" aria-label="Recommendations. Swipe left for not interested, right for interested."><div class="swipe-brand">${icon('rotate-ccw')} rewatch<span>.</span></div><div class="swipe-stamp skip-stamp">NOT INTERESTED</div><div class="swipe-stamp save-stamp">INTERESTED</div><button class="swipe-film-poster" data-detail="${esc(m.id)}" aria-label="Your Take on ${esc(m.title)}">${photo(m)}</button><div class="swipe-film-copy"><div class="eyebrow">WHAT DID YOU THINK?</div><h2>${esc(m.title)}</h2>${personalRating(library[m.id]?.rating)}${languageInfo(m)}<p class="muted small">${m.year} · ${m.runtime?`${m.runtime} min`:'Runtime unknown'} · ${esc(m.genres.join(' / ')||'Genres unavailable')}</p><p>${esc(m.overview)}</p><div class="why">${icon('sparkles')}${esc((m.reasons||[]).slice(0,2).join(' · '))}</div><p class="small muted">Tap the poster for your rating, rewatch, status &amp; review.</p></div></article>`;}

function beginSwipeExposure(movie){
 if(!movie||swipeExposure?.id===movie.id)return;
 finishSwipeExposure('card_changed');
 swipeExposure={id:movie.id,startedAt:performance.now()};
 track('recommendation',movie.id,{placement:'swipe',interaction:'swipe_impression',session_id:recommendationSessionId,mood:filters.mood||null}).catch(()=>{});
}
function finishSwipeExposure(reason){
 if(!swipeExposure)return;
 const exposure=swipeExposure;swipeExposure=null;
 const dwell=Math.max(0,Math.round(performance.now()-exposure.startedAt));
 if(dwell>=250)track('recommendation',exposure.id,{placement:'swipe',interaction:'swipe_dwell',session_id:recommendationSessionId,dwell_ms:Math.min(dwell,30*60*1000),reason}).catch(()=>{});
}

function hero(m){return `<section class="hero recommendation-hero" aria-label="Your recommendation for this hour"><div class="swipe-stamp skip-stamp">NOT RIGHT</div><div class="swipe-stamp save-stamp">RIGHT PICK</div>${heroClip(m,esc)}<div class="hero-image">${photo(m,true)}</div><div class="hero-mobile-poster">${photo(m)}</div><div class="hero-shade"></div><div class="hero-content"><span class="recommend-tag">${icon('sparkles')} PICKED FOR YOUR MOMENT</span><h2>${esc(m.title)}</h2>${personalRating(library[m.id]?.rating)}<div class="hero-meta">${m.year}<span>·</span>${m.runtime?m.runtime+' min':'Runtime unknown'}${m.kind==='tv'?' / episode':''}<span>·</span>${esc(m.language)}<span>·</span>${esc(m.genres.join(' / ')||'Genres unavailable')}</div><p>${esc(m.overview)}</p><div class="why">${icon('sparkle')} ${esc((m.reasons||[]).slice(0,2).join(' · '))}</div><div class="hero-buttons"><button class="primary" data-action="right-pick">Right movie</button><button class="glass" data-action="reject-pick">Not the right movie</button><button class="glass" data-action="another-pick">Another suggestion</button></div></div><div class="hero-bottom"><button class="home-your-take" data-action="take" aria-label="${recommendationActionLabel(library[m.id])}">${icon(hasRecordedTake(library[m.id])?'info':'popcorn')}<span>${recommendationActionLabel(library[m.id])}</span></button></div></section>${recommendationPreview(m,esc)}`;}
function searchView(){const result=searchMovies(preferredTitles(catalog),query);return `<h1>Search results</h1><section id="profile-search-results"></section>${titleSearchSections(result.slice(searchPage*60,searchPage*60+60),m=>`<article>${card(m)}</article>`)}${musicSearchSection(query,preferredTitles(catalog),esc)}<div class="public-pagination"><button data-search-prev ${searchPage===0?'disabled':''}>Previous titles</button><span>Page ${searchPage+1}</span><button data-search-next ${(searchPage+1)*60>=result.length?'disabled':''}>More titles</button></div>`;}

function collection(collectionView=view){const unavailable=Object.keys(library).filter(id=>!catalog.some(m=>m.id===id)).length;const retained=unavailable?`<p role="status">${unavailable} saved entries are unavailable under current catalog access. Your saved data is retained.</p>`:'';const kindTabs=`<div class="collection-status-tabs" aria-label="Collection type">${[['movie','Movies'],['tv','Shows'],['anime','Anime'],['albums','Albums']].map(([key,label])=>`<button data-library-kind="${key}" aria-pressed="${collectionKind===key}">${label}</button>`).join('')}</div>`;if(collectionView==='library'&&collectionKind==='albums')return kindTabs+'<div id="album-collection-root"></div>';const matchesTab=(m,tab)=>tab==='watched'?library[m.id]?.status==='watched':tab==='never'?library[m.id]?.status==='never':tab==='unwatched'?library[m.id]?.status==='unwatched':(!library[m.id]?.status||['watchlist','watching'].includes(library[m.id].status));const collectionTitles=preferredTitles(catalog).filter(m=>inJournal(library[m.id])&&matchesTitleKind(m,collectionKind));const titles=preferredTitles(catalog).filter(m=>collectionView==='rewatch'?library[m.id]?.rewatch:(collectionView==='journal'||collectionView==='library')?inJournal(library[m.id])&&(collectionView!=='library'||(matchesTitleKind(m,collectionKind)&&matchesTab(m,collectionTab))):collectionView==='journal-removed'?library[m.id]?.journal_removed:library[m.id]&&(library[m.id].status||library[m.id].saved||library[m.id].rewatch||library[m.id].rating||library[m.id].review||library[m.id].director_cuts?.length)).sort((a,b)=>collectionSort==='title'?a.title.localeCompare(b.title):collectionSort==='year'?(b.year||0)-(a.year||0)||a.title.localeCompare(b.title):(library[b.id]?.rating??-1)-(library[a.id]?.rating??-1)||a.title.localeCompare(b.title));return `${retained}${collectionView==='library'?kindTabs:''}${collectionView==='library'?'<section class="collection-entry"><div><div class="eyebrow">YOUR OWN GOOD TASTE</div><h2>Something worth coming back to.</h2><p>Films, songs, and albums. Find your next watch or listen.</p></div><button class="primary" data-view="collection-recommend">✦ Recommend from your collection</button></section>':''}<div class="collection-tabs"><button data-view="browse">Browse films</button><button data-view="music">Music</button>${featureAllowed('storyboard')?'<button data-view="storyboard">Storyboard</button>':''}${featureAllowed('cuts')?'<button data-view="cuts">Director’s Cut</button>':''}<button data-view="insights">My favorite creators</button></div><label class="collection-sort">Sort by<select data-collection-sort>${[['rating','Rating · highest first'],['title','Title · A–Z'],['year','Year · newest first']].map(([key,label])=>`<option value="${key}" ${collectionSort===key?'selected':''}>${label}</option>`).join('')}</select></label><div class="eyebrow">YOUR PERSONAL CINEMA SPACE</div>${collectionView==='library'?`<div class="collection-status-tabs" role="tablist" aria-label="Collection categories">${[['watchlist','Want to watch'],['watched','Watched'],['unwatched','Never watched']].map(([key,label])=>`<button role="tab" data-collection-tab="${key}" aria-selected="${collectionTab===key}">${label}<span>${collectionTitles.filter(m=>matchesTab(m,key)).length}</span></button>`).join('')}</div>`:''}<h1>${collectionView==='rewatch'?'Stories worth coming back to.':collectionView==='journal-removed'?'Removed from your journal.':collectionView==='journal'?'Every watch leaves a little something.':'Your journal, your story.'}</h1><p class="muted">${collectionView==='rewatch'?'A home for the films and shows you would watch all over again.':collectionView==='journal-removed'?'Your notes are kept. Restore a title whenever you want.':collectionView==='journal'?'Everything you save, watch, and write — in one journal.':'Want to watch, watched, and never watched — your journal in one place.'}</p>${titles.length?['journal','journal-removed'].includes(collectionView)?`<div class="journal">${titles.map(m=>`<article><button type="button" class="journal-poster" data-detail="${esc(m.id)}" aria-label="Your Take on ${esc(m.title)}">${photo(m)}</button><div><button data-detail="${m.id}" class="card-title">${esc(m.title)}</button><p class="stars">${library[m.id].rating?`${library[m.id].rating}/5 ★`:''}</p>${meterBadge(library[m.id])}<p class="journal-review-text">${taggedReview(library[m.id].review||'No written review yet.',esc)}</p><button data-detail="${m.id}">Edit entry ${icon('arrow-up-right')}</button><button data-story-share="${esc(m.id)}">Share story</button>${featureAllowed('storyboard')?`<button data-journal-notes="${esc(m.id)}">Personal notes &amp; memories</button>`:''}<button data-journal-id="${esc(m.id)}" data-journal-change="${collectionView==='journal-removed'?'restore':'remove'}">${collectionView==='journal-removed'?'Restore to my journal':'Remove from my journal'}</button></div></article>`).join('')}</div>`:`<div class="movie-grid">${titles.map(m=>`<div>${card(m)}<div class="collection-status"><button class="quiet" data-memory-title="${esc(m.id)}">${icon('heart')} ${library[m.id]?.storyboard?.memory?'Your moment':'Add a moment'}</button><br>${meterBadge(library[m.id])}<br>${esc(library[m.id].status==='never'?'Not interested':library[m.id].status==='watched'?'Watched':library[m.id].status==='unwatched'?'Never watched':'Want to watch')}${library[m.id].rating?` · ★ ${library[m.id].rating}/5`:''}</div></div>`).join('')}</div>`:`<div class="empty">${icon('clapperboard')}<h2>${collectionView==='library'?'No titles in this tab yet.':'Your story starts with one movie.'}</h2><p>Save a rewatch, start watching, or leave your first review.</p><button class="primary" data-view="swipe">Find something to watch</button></div>`}`;}
function insights(){return '<div id="creator-page-root"></div>';}
function community(){return `<div class="eyebrow">CINEMA IS BETTER TOGETHER</div><h1>Find your kind of movie people.</h1><p class="muted">Your circle will be built around shared taste, family, and the places you call home.</p><div class="empty">${icon('users')}<h2>Your community is coming next.</h2><p>There are no community recommendations yet. Your watch history and Reviews remain private. Opt-in circles and location sharing are planned for the next release.</p><button data-view="discover" class="primary">Build your taste profile</button></div>`;}

async function rejectPick(id,placement){const logged=await rejectRecommendation(id,{save,track,context:{...filters,placement}});toast(logged?'Noted. This title will not be recommended again.':'Title excluded. Feedback activity could not be logged.');}
function enjoyRecommendation(movie){
 const dialog=document.querySelector('#recommendation-popup');if(!dialog)return;
 dialog.innerHTML=`<button class="close" data-enjoy-close aria-label="Close">${icon('x')}</button><h2 id="recommendation-heading">Enjoy your ${movie.kind==='tv'?'show':'movie'}!</h2><p>Come back for your next recommendation!</p><button class="primary" data-enjoy-close>Got it</button>`;
 dialog.querySelectorAll('[data-enjoy-close]').forEach(button=>button.onclick=()=>dialog.close());
 dialog.onclick=event=>{if(event.target===dialog)dialog.close();};
 dialog.showModal();createIcons();
}
function recommendationPopup(savedId=null,seen=[]){
 const dialog=document.querySelector('#recommendation-popup');if(!dialog)return;
 const m=recommend(preferredTitles(catalog),filters,library,events,[...excluded,...seen,...(savedId?[savedId]:[])])[0];
 dialog.innerHTML=`<button class="close" data-rec-close aria-label="Close recommendation">${icon('x')}</button><div class="eyebrow">${savedId?'SAVED TO YOUR JOURNAL':'PICKED FOR YOUR MOMENT'}</div><h2 id="recommendation-heading">${m?'Your next story could be…':'No matching recommendation right now'}</h2>${m?`<div class="recommendation-preview"><div class="detail-poster">${photo(m)}</div><div><h3>${esc(m.title)}</h3>${personalRating(library[m.id]?.rating)}<p class="muted">${m.year} · ${esc(m.language)}</p><p>${esc((m.reasons||[]).slice(0,2).join(' · '))}</p></div></div><div class="recommendation-buttons"><button class="primary" data-rec-open>${recommendationActionLabel(library[m.id])}</button><button data-rec-next>Recommend again</button><button data-rec-reject>Not the right movie</button></div>`:'<p class="muted">Try changing your mood, language, genre, or streaming filters on Home.</p>'}<button data-rec-browse>Keep browsing</button>`;
 dialog.querySelectorAll('[data-rec-close]').forEach(b=>b.onclick=()=>dialog.close());
 dialog.querySelector('[data-rec-browse]').onclick=()=>{dialog.close();if(savedId)navigate('swipe');};
 dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
 if(m){dialog.querySelector('[data-rec-reject]').onclick=async e=>{e.currentTarget.disabled=true;try{await rejectPick(m.id,'popup');dialog.close();render();recommendationPopup(savedId,[...seen,m.id]);}catch(error){toast(error.message);e.target.disabled=false;}};dialog.querySelector('[data-rec-open]').onclick=()=>{dialog.close();openRecommendation(m.id);};dialog.querySelector('[data-rec-next]').onclick=()=>recommendationPopup(savedId,[...seen,m.id]);track('recommendation',m.id,{...filters,placement:'popup'}).catch(()=>toast('Recommendation shown; activity logging unavailable.'));}
 if(!dialog.open)dialog.showModal();createIcons();
}

const reviewDrafts=new Map();
window.addEventListener('beforeunload',e=>{if([...reviewDrafts.values()].some(d=>d.dirty)){e.preventDefault();e.returnValue='';}});
function rewatchInfoButton(id){return `<button type="button" class="rewatch-info-toggle" data-rewatch-info="${esc(id)}" aria-pressed="${!!library[id]?.rewatch}">${icon('repeat-2')}<span>${library[id]?.rewatch?'Rewatch · Remove':'Add to rewatch'}</span></button>`;}
function bindRewatchInfo(dialog,id){const button=dialog.querySelector('[data-rewatch-info]');if(!button)return;button.onclick=async()=>{button.disabled=true;try{const enabled=!library[id]?.rewatch;await save(id,{rewatch:enabled,...(!enabled&&library[id]?.rewatch_meter>=4?{rewatch_meter:null}:{})});button.setAttribute('aria-pressed',String(enabled));button.querySelector('span').textContent=enabled?'Rewatch · Remove':'Add to rewatch';const checkbox=dialog.querySelector('[name=rewatch]');if(checkbox)checkbox.checked=enabled;if(!enabled)dialog.querySelectorAll('[name=rewatch_meter]').forEach(r=>r.checked=String(library[id]?.rewatch_meter)===r.value);toast(enabled?'Added to your rewatch list.':'Removed from your rewatch list.');}catch(e){toast(e.message);}finally{button.disabled=false;}};}
function ratingStatusBars(v){return `<fieldset class="choice-field"><legend>Status (required)</legend><div class="status-bar">${[['watchlist','Want to watch'],['watched','Watched'],['unwatched','Never watched'],['never','Never want to watch']].map(([value,label])=>`<label><input type="radio" name="status" required value="${value}" ${(v.status==='watching'?'watchlist':v.status)===value?'checked':''}><span>${label}</span></label>`).join('')}</div><button type="button" class="quiet" data-clear-status>Clear status</button></fieldset>${ratingSlider(v.rating??null)}`;}
function bindRatingClear(form,id,persist=true){
 let chain=Promise.resolve(),last=null;
 const feedback=document.createElement('p');feedback.className='rating-save-status small muted';feedback.setAttribute('role','status');form.querySelector('.choice-field').after(feedback);
 const autoSave=value=>{if(!persist||form.elements.status.value!=='watched')return;const key=String(value);if(last===key)return;last=key;feedback.textContent='Saving rating…';
 const patch={status:'watched',rating:value,...journalSavePatch()};
 chain=chain.then(()=>save(id,patch)).then(()=>{if(last===key){feedback.textContent='Rating saved';const summary=form.closest('dialog')?.querySelector('[data-personal-rating-summary]');if(summary)summary.innerHTML=personalRating(library[id]?.rating);}}).catch(error=>{last=null;feedback.textContent='Rating not saved. Adjust it to retry.';toast(error.message);});form.ratingSave=chain;
 };
 bindRatingSlider(form,()=>{},autoSave);const slider=form.querySelector('.rating-slider');const sync=()=>{const watched=form.elements.status.value==='watched';slider.hidden=!watched;slider.querySelectorAll('input,button').forEach(el=>el.disabled=!watched);};form.querySelectorAll('[name=status]').forEach(el=>el.addEventListener('change',()=>{sync();if(!persist)return;const status=form.elements.status.value||null;feedback.textContent='Saving status…';chain=chain.then(()=>save(id,{...(status?journalSavePatch():removeJournalPatch()),status,...(!status?{rewatch_meter:null}:{}),...(status==='never'?swipePatch('hide'):library[id]?.status==='never'?swipePatch('restore'): {})})).then(()=>{feedback.textContent='Status saved';toast(!status?'Status cleared. Removed from your collection.':status==='never'?'This title will not be recommended.':'Saved to your collection.');}).catch(error=>{feedback.textContent='Status not saved. Please try again.';toast(error.message);});form.ratingSave=chain;}));form.querySelector('[data-clear-status]').onclick=()=>{form.querySelectorAll('[name=status]').forEach(el=>el.checked=false);sync();form.querySelector('[name=status]')?.dispatchEvent(new Event('change'));};sync();}
async function resolveTitle(id,{refreshLocked=false}={}){try{return await ensureCatalogTitle(catalog,id,{db,loadTitle:loadTitleById,canReview:canReviewTitle,refreshLocked});}catch{return catalog.find(m=>m.id===id)||null;}}
async function shareStory(id,entry=library[id]||{}){const movie=await resolveTitle(id,{refreshLocked:true});if(!movie){toast('This title could not be loaded for sharing. Please refresh and try again.');return;}let profileUrl=null;try{if(user&&db){const {data}=await db.from('member_profiles').select('username').eq('user_id',user.id).maybeSingle();if(data?.username)profileUrl='https://rewatch.world/profile/'+encodeURIComponent(data.username)+'/reviews';}}catch{}openStoryShare({movie,entry,catalog,profileUrl,theme:document.documentElement.dataset.theme,onShared:method=>recordRecommendationSignal('share',id,{placement:'review_story',method})});}
function reviewKey(id){return `${user?.id||'demo'}:${id}`;}
async function openRecommendation(id){const m=await resolveTitle(id,{refreshLocked:true});if(!m||!canReviewTitle(m)){toast('This title becomes available on its release date.');return;}if(hasRecordedTake(library[id]))fullDetail(id);else openTitleStatus(id);}
function openReview(id,patch){openTitleStatus(id,patch);}
async function openTitleStatus(id,patch){const title=await resolveTitle(id,{refreshLocked:true});if(!title){toast('This title could not be loaded. Please refresh and try again.');return;}if(!canReviewTitle(title)){toast('This title becomes available on its release date.');return;}if(!document.querySelector('#detail')){const dialog=document.createElement('dialog');dialog.id='detail';app.append(dialog);}detail(id,patch);}
function alignTakeMedia(dialog,movie){
 const reviewArea=dialog.querySelector('textarea[name="review"]');if(reviewArea){const hint=document.createElement('p');hint.className='review-slide-hint small muted';hint.setAttribute('role','status');hint.setAttribute('aria-live','polite');reviewArea.after(hint);const update=()=>{const count=reviewSlides(reviewArea.value).length;hint.textContent=count?`${count} Review ${count===1?'slide':'slides'} · ${count+1} total including the poster.${count>1?` Your text extends to slide ${count+1}. Shorten it to use fewer slides.`:''}`:'Your post starts with a poster. Your Review appears on the next slide.';};reviewArea.addEventListener('input',update);update();}
 {
  const share=document.createElement('button');share.type='button';share.className='take-share-review';share.textContent='Share Review';share.onclick=()=>String(library[movie.id]?.review||'').trim()?shareStory(movie.id):toast('Write and save your Review first, then share it.');const heading=dialog.querySelector('.quick-title,.detail-header');if(heading)heading.after(share);else dialog.append(share);
 }

 const old=dialog.querySelector('[data-more-film]');if(old)old.remove();
 const about=document.createElement('a');about.className='take-about-link';about.href='/film/'+encodeURIComponent(movie.id)+'?section=about';about.textContent='More about the film →';
 const header=dialog.querySelector('.quick-title,.detail-header');if(header)header.before(about);

 dialog.querySelectorAll('.film-song-links,.film-music-table').forEach(el=>el.remove());
 dialog.querySelectorAll('.title-videos').forEach(el=>{if(el.querySelector('h3')?.textContent==='Trailer')el.remove();});
 const entryForm=dialog.querySelector('#entry-form,#quick-entry-form');if(entryForm)dialog.querySelectorAll('.title-videos').forEach(section=>{section.classList.add('take-media');entryForm.after(section);});
 const trailer=titleVideoList(movie).find(v=>['Trailer','Teaser'].includes(v.type)&&v.mode==='embed');
 const poster=dialog.querySelector('.detail-poster');
 if(trailer&&poster){
  poster.classList.add('take-trailer-poster');const play=document.createElement('button');play.type='button';play.className='take-trailer-play';play.setAttribute('aria-label','Play trailer');play.title='Play trailer';play.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/></svg>';poster.append(play);
  play.onclick=()=>{poster.querySelector('.take-inline-trailer')?.remove();const player=document.createElement('div');player.className='take-inline-trailer';player.innerHTML=mediaPreview(trailer,esc);poster.append(player);player.querySelector('[data-play-youtube]')?.click();play.hidden=true;};
 }
}


function memoryField(v){if(!featureAllowed('storyboard'))return '';return `<section class="personal-moment"><h3>Moments</h3><p class="muted small">A moment is a personal memory connected to a film, show, or song — who you were with, where you were, or how it made you feel. It stays private.</p><label>What is the one moment you had watching this film/show or listening to its song?<textarea name="personal_memory" rows="4" maxlength="10000" placeholder="This was the first movie date I went on with my partner. Or: this song reminds me of our road trip…">${esc(v.storyboard?.memory||'')}</textarea></label></section>`;}
function personalMemoriesPage(tab){const moments=tab==='moments';const titles=preferredTitles(catalog).filter(m=>moments?library[m.id]?.storyboard?.memory?.trim():library[m.id]?.rewatch_meter);return `<h2>${moments?'Moments':'Rewatch meter'}</h2><p class="muted">${moments?'Keep the memories that make a film, show, or song special. Your first movie date, a family tradition, or a song from a memorable day. Only you can see these moments.':'Your five-level answer to: would you watch it again?'}</p><button data-view="browse">Find a title to add ${moments?'a moment':'a meter'}</button><div class="movie-grid">${titles.map(m=>`<article>${card(m)}${moments?`<p class="personal-memory-copy">${esc(library[m.id].storyboard.memory)}</p>`:meterBadge(library[m.id])}<button data-memory-title="${esc(m.id)}">Edit ${moments?'moment':'meter'}</button></article>`).join('')||'<p>No entries yet. Open Your Take on any title to add one.</p>'}</div>`;}

function detail(id,initialPatch={}){const m=catalog.find(m=>m.id===id);if(!m)return;const draftKey=reviewKey(id),v={...library[id],...reviewDrafts.get(draftKey)?.patch,...initialPatch},dialog=document.querySelector('#detail');dialog.classList.add('quick-entry');
 dialog.innerHTML=`<button class="close" data-close aria-label="Close movie actions">${icon('x')}</button><div class="quick-title"><div class="detail-poster">${photo(m)}</div><div><div class="eyebrow your-take-heading">${icon('popcorn')} YOUR TAKE</div><h2>${esc(m.title)}</h2>${languageInfo(m)}<div data-personal-rating-summary>${personalRating(v.rating)}</div></div></div>${titleMetadata(m,esc)}<form id="quick-entry-form"><button type="button" class="rewatch-info-toggle" data-rewatch-draft aria-pressed="${!!v.rewatch}">${icon('repeat-2')}<span>${v.rewatch?'Rewatch selected':'Add to rewatch'}</span></button>${ratingStatusBars(v)}${memoryField(v)}<section class="quick-review"><label for="quick-review-text">Review</label><textarea id="quick-review-text" name="review" rows="5" maxlength="5000" placeholder="Write your Review of the film…">${esc(v.review||'')}</textarea><button type="button" class="clear-review quiet">Clear review</button></section><button class="primary" type="submit">Save Your Take</button></form>${hasRecordedTake(library[id])?'<button class="quiet" data-more-film>More about the film</button>':''}`;
 alignTakeMedia(dialog,m);dialog.showModal();createIcons();dialog.querySelector('[data-close]').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog)dialog.close();};dialog.addEventListener('close',()=>{dialog.classList.remove('quick-entry');render();},{once:true});
 const form=dialog.querySelector('form');bindRatingClear(form,id,false);const rewatchButton=form.querySelector('[data-rewatch-draft]');rewatchButton.onclick=()=>{const enabled=rewatchButton.getAttribute('aria-pressed')!=='true';rewatchButton.setAttribute('aria-pressed',String(enabled));rewatchButton.querySelector('span').textContent=enabled?'Rewatch selected':'Add to rewatch';};const patch=()=>{const f=new FormData(form);return {status:f.get('status'),rating:parseRating(form.elements.rating.value),review:String(f.get('review')||'').trim(),...reviewMemoryPatch(library[id]||{},f.get('personal_memory'),featureAllowed('storyboard')),rewatch:rewatchButton.getAttribute('aria-pressed')==='true',...(!f.get('status')||rewatchButton.getAttribute('aria-pressed')!=='true'&&v.rewatch_meter>=4?{rewatch_meter:null}:{})};};


 const remember=()=>reviewDrafts.set(draftKey,{dirty:true,patch:patch()});form.addEventListener('input',remember);form.addEventListener('change',remember);rewatchButton.addEventListener('click',remember);form.querySelector('[data-clear-status]').addEventListener('click',remember);form.querySelector('.clear-rating').addEventListener('click',remember);
 const area=form.elements.review;form.querySelector('.clear-review').onclick=()=>{area.value='';area.dispatchEvent(new Event('input',{bubbles:true}));area.focus();remember();};
 bindReviewTags(area,{movie:m,catalog,reviews:Object.values(library).map(v=>v.review||'')});
 dialog.querySelector('[data-more-film]')?.addEventListener('click',()=>{dialog.close();goRoute('/film/'+encodeURIComponent(id)+'?section=about');});
 form.onsubmit=async e=>{e.preventDefault();if(form.dataset.saving)return;form.dataset.saving='true';const submit=e.submitter||form.querySelector('button[type=submit]');if(submit)submit.disabled=true;let finishSaving=async()=>{};let saved=false;let changes=null;let advance=false;try{await form.ratingSave;advance=['swipe','discover'].includes(view)&&active?.id===id;changes=patch();if(!changes.status)throw Error('Select a status before saving Your Take.');finishSaving=await showTakeSaving();await save(id,{...changes,...(changes.status?journalSavePatch():removeJournalPatch()),...(changes.status==='never'?swipePatch('hide'):v.status==='never'?swipePatch('restore'):{}),...(advance?{recommend_after:new Date(Date.now()+86400000).toISOString()}:{})});reviewDrafts.delete(draftKey);if(advance)excluded.push(id);saved=true;}catch(err){toast(err.message);if(submit)submit.disabled=false;}finally{delete form.dataset.saving;await finishSaving();}if(!saved)return;dialog.close();if(advance)requestAnimationFrame(()=>window.scrollTo(0,0));toast(String(changes.review||'').trim()?'Your Take saved.':'Review cleared.');if(String(changes.review||'').trim())promptStoryShare({onShare:()=>shareStory(id)});};

}

function fullDetail(id){
 const m=catalog.find(m=>m.id===id);if(!m)return;
 const v=library[id]||{},dialog=document.querySelector('#detail')||Object.assign(document.createElement('dialog'),{id:'detail'});if(!dialog.isConnected)app.append(dialog);dialog.classList.remove('quick-entry');
 dialog.innerHTML=`<button class="close" data-close aria-label="Close details">${icon('x')}</button>
 <div class="detail-header"><div class="detail-poster">${photo(m)}</div><div><div class="eyebrow">MORE ABOUT THE FILM</div><h2>${esc(m.title)}</h2>${languageInfo(m)}<div data-personal-rating-summary>${personalRating(v.rating)}</div>${rewatchInfoButton(id)}<p class="muted">${esc(m.genres.join(' · '))} · ${m.runtime?m.runtime+' min'+(m.kind==='tv'?' / episode':''):'Runtime unknown'}</p><p>${esc(m.overview)}</p>${titleMetadata(m,esc)}<p class="small"><strong>Creator</strong> ${esc(m.director)}</p></div></div>
${m.kind==='tv'?'<div id="show-episodes"></div>':''}
 <form id="entry-form">${ratingStatusBars(v)}
 ${memoryField(v)}<section class="quick-review"><label for="edit-take-review">Your Review</label><textarea id="edit-take-review" name="review" rows="6" maxlength="5000">${esc(v.review||'')}</textarea><button type="button" class="clear-review quiet">Clear review</button></section><button class="primary" type="submit">Save Your Take</button></form>
 <button type="button" id="open-storyboard">Open Storyboard · notes &amp; first-watch memories</button>
 <section class="directors-cut"><div class="cut-heading"><div><div class="eyebrow">KEEP THE PARTS YOU LOVE</div><h3>Moments · Director’s Cut</h3></div>${icon('clapperboard')}</div><p class="muted small">The song you hum. The scene you replay. Star your favorites to shape your next recommendation.</p><div id="saved-moments"></div>
 <form id="moment-form"><input type="hidden" name="moment_id"><div class="filter-row"><label>What stayed with you?<select name="type">${options(momentTypes,'Song')}</select></label><label>Moment name<input name="title" required maxlength="160" placeholder="Song, album, scene, or dialogue title"></label></div><div class="filter-row"><label>Artist or composer (optional)<input name="creator" maxlength="160" placeholder="Who made it memorable?"></label><label>Link (optional)<input name="url" type="url" placeholder="https://music.youtube.com/…"></label></div><label>Mood or genre tags (optional)<input name="tags" placeholder="romantic, relaxed, music" maxlength="327"></label><label>Why you love it<textarea name="note" rows="2" maxlength="2000" placeholder="The moment I always come back to…"></textarea></label><label class="check-label"><input name="starred" type="checkbox" checked> ★ Favorite — use this for recommendations</label><div class="moment-form-actions"><button type="submit" class="primary" id="save-moment">${icon('star')} Save moment</button><button type="button" id="cancel-moment" hidden>Cancel edit</button></div></form></section>
 <div class="detail-links"><section class="inapp-availability"><h3>Where to watch · ${filters.region==='IN'?'India':'United States'}</h3><p>${esc([...new Set([...(m.providers?.[filters.region]?.flatrate||[]),...(m.providers?.[filters.region]?.free||[]),...(m.providers?.[filters.region]?.ads||[])].map(p=>p.provider_name))].join(' · ')||'No subscription or free streaming listing verified for this region.')}</p><p class="small muted">Availability from TMDB / JustWatch. Audio options can vary by service and region.</p></section><p class="muted small">Paste a favorite link above to keep it. Favorite songs and albums guide suggestions through their film, tags, and matching artists in your saved music. Cast and director matches also shape your picks.</p></div>`;
 alignTakeMedia(dialog,m);dialog.showModal();createIcons({icons});bindRewatchInfo(dialog,id);
 if(m.kind==='tv')mountEpisodes(dialog.querySelector('#show-episodes'),{db,titleId:id,esc});
 const reviewLink=dialog.querySelector('[data-public-reviews]');if(reviewLink)reviewLink.onclick=()=>{dialog.addEventListener('close',()=>{goRoute(`/film/${encodeURIComponent(id)}`);},{once:true});dialog.close();};
 dialog.querySelector('#open-storyboard').hidden=!featureAllowed('storyboard');
 dialog.querySelector('.directors-cut').hidden=!featureAllowed('cuts');
 dialog.querySelector('#open-storyboard').onclick=()=>{storyTitle=id;dialog.close();navigate('storyboard');};
 dialog.querySelector('[data-close]').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>render(),{once:true});
 dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
 const entry=dialog.querySelector('#entry-form');bindRatingClear(entry,id);
 const reviewArea=entry.elements.review;entry.querySelector('.clear-review').onclick=()=>{reviewArea.value='';reviewArea.dispatchEvent(new Event('input',{bubbles:true}));reviewArea.focus();};
 bindReviewTags(reviewArea,{movie:m,catalog,reviews:Object.values(library).map(v=>v.review||'')});
 entry.onsubmit=async e=>{e.preventDefault();const submit=e.submitter;submit.disabled=true;try{await entry.ratingSave;const data=new FormData(entry);if(!data.get('status'))throw Error('Select a status before saving Your Take.');const rating=parseRating(entry.elements.rating.value),status=data.get('status');const review=String(data.get('review')||'').trim();await save(id,{...(status?journalSavePatch():removeJournalPatch()),status,rating,review,...reviewMemoryPatch(library[id]||{},data.get('personal_memory'),featureAllowed('storyboard'))});if(review)dialog.addEventListener('close',()=>promptStoryShare({onShare:()=>shareStory(id)}),{once:true});dialog.close();toast(review?'Saved to my journal.':'Review cleared.');track('journal_update',id,{status,rating,rewatch_meter:library[id].rewatch_meter}).catch(()=>toast('Journal saved; activity logging unavailable.'));}catch(err){toast(err.message);}finally{submit.disabled=false;}};
 const form=dialog.querySelector('#moment-form');
 function resetMoment(){form.reset();form.elements.moment_id.value='';form.querySelector('#save-moment').textContent='★ Save moment';form.querySelector('#cancel-moment').hidden=true;}
 function refreshMoments(){
  const items=library[id]?.director_cuts||[];
  dialog.querySelector('#saved-moments').innerHTML=items.length?items.map(c=>momentCard(c,id,true)).join(''):'<p class="cut-empty">No moments saved yet. Start with a song you love.</p>';
  createIcons({icons});
  dialog.querySelectorAll('[data-star-moment]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{await save(id,{director_cuts:(library[id]?.director_cuts||[]).map(c=>c.id===b.dataset.starMoment?{...c,starred:!c.starred}:c)});refreshMoments();toast('Favorite preference updated.');}catch(err){b.disabled=false;toast(err.message);}});
  dialog.querySelectorAll('[data-edit-moment]').forEach(b=>b.onclick=()=>{const c=(library[id]?.director_cuts||[]).find(c=>c.id===b.dataset.editMoment);if(!c)return;form.elements.moment_id.value=c.id;for(const key of ['title','type','url','creator','note'])form.elements[key].value=c[key]||'';form.elements.tags.value=(c.tags||[]).join(', ');form.elements.starred.checked=c.starred;form.querySelector('#save-moment').textContent='Save changes';form.querySelector('#cancel-moment').hidden=false;form.elements.title.focus();});
  dialog.querySelectorAll('[data-remove-moment]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{await save(id,{director_cuts:(library[id]?.director_cuts||[]).filter(c=>c.id!==b.dataset.removeMoment)});if(form.elements.moment_id.value===b.dataset.removeMoment)resetMoment();refreshMoments();toast('Moment removed.');}catch(err){b.disabled=false;toast(err.message);}});
 }
 form.querySelector('#cancel-moment').onclick=resetMoment;
 form.onsubmit=async e=>{e.preventDefault();const submit=e.submitter;submit.disabled=true;try{const data=new FormData(form),moment=normalizeMoment({...Object.fromEntries(data),starred:data.has('starred')},data.get('moment_id')||crypto.randomUUID());const existing=library[id]?.director_cuts||[];await save(id,{director_cuts:existing.some(c=>c.id===moment.id)?existing.map(c=>c.id===moment.id?moment:c):[...existing,moment]});resetMoment();refreshMoments();toast(moment.starred?'Favorite saved — your next picks will reflect it.':'Moment saved to Director’s Cut.');}catch(err){toast(err.message);}finally{submit.disabled=false;}};
 refreshMoments();
 const helpfulButton=dialog.querySelector('[data-helpful]');if(helpfulButton)helpfulButton.onclick=async e=>{const b=e.currentTarget;try{await track('recommendation_helpful',id,{...filters});b.disabled=true;toast('Thanks — your feedback will shape future picks.');}catch(err){toast(err.message);}};
 dialog.addEventListener('click',e=>{const link=e.target.closest('a[data-outbound]');if(link)track(link.dataset.outbound,id,{url:link.href}).catch(()=>toast('Link opened; click logging unavailable.'));});
}
function momentCard(c,id,editable=false){
 let link='';try{link=safeMomentUrl(c.url);}catch{}
 return `<article class="moment-card"><div class="moment-main"><span class="moment-type">${esc(c.type)}</span><h4>${esc(c.title)}</h4>${c.creator?`<p class="small muted">${esc(c.creator)}</p>`:''}${c.note?`<p class="moment-note">${esc(c.note)}</p>`:''}<div class="moment-tags">${(c.tags||[]).map(t=>`<span>${esc(t)}</span>`).join('')}</div>${link?`<a href="${esc(link)}" target="_blank" rel="noopener noreferrer" data-title="${esc(id)}" data-outbound="${['Song','Album'].includes(c.type)?'music_click':'interview_click'}">Open saved link ↗</a>`:''}</div><div class="moment-actions">${editable?`<button type="button" class="moment-star ${c.starred?'starred':''}" data-star-moment="${esc(c.id)}" aria-label="${c.starred?'Unstar':'Star'} ${esc(c.title)}" aria-pressed="${c.starred}">★</button><button type="button" data-edit-moment="${esc(c.id)}">Edit</button><button type="button" data-remove-moment="${esc(c.id)}">Remove</button>`:`<span class="moment-star ${c.starred?'starred':''}">${c.starred?'★':'☆'}</span>`}</div></article>`;
}
function cutsView(){
 const titles=catalog.filter(m=>(library[m.id]?.director_cuts||[]).length||library[m.id]?.rewatch_meter===5);
 return `<div class="eyebrow">YOUR PERSONAL HIGHLIGHT REEL</div><h1>Director’s Cut<span class="brand-dot">.</span></h1><p class="muted">The little things that make a film yours. Starred moments help find your next story.</p>${titles.length?titles.map(m=>`<section class="cut-film"><div class="cut-film-header"><div class="cut-film-poster">${photo(m)}</div><div><h2>${esc(m.title)}</h2><p class="muted small">${m.year} · ${esc(m.language)}</p>${meterBadge(library[m.id])}</div><button data-detail="${m.id}">Add or edit moments</button></div>${(library[m.id].director_cuts||[]).map(c=>momentCard(c,m.id)).join('')||'<p class="cut-empty">Saved in your gallery. Add the moments that brought you here.</p>'}</section>`).join(''):`<div class="empty">${icon('music-2')}<h2>Start with the song you can’t forget.</h2><p>Open a film, find Director’s Cut, and save a song, scene, or line. Star it to shape your recommendations.</p><button data-view="discover" class="primary">Find a film</button></div>`}`;
}
function meterBadge(entry){return entry?.rewatch?'<span class="meter-badge">↻ Rewatch</span>':'';}
function renderLogin(){
 const denied=!!user&&!access.allowed;
 const signedIn=!!user&&access.allowed;
 app.innerHTML=`<main class="login-page"><section class="login-story"><a class="brand" href="/" aria-label="Rewatch home"><span class="brand-icon">${icon('rotate-ccw')}</span>rewatch<span class="brand-dot">.</span></a><div class="login-story-copy"><div class="eyebrow">PERSONAL CINEMATE</div><h1>For the films.<br>The feelings.<br><span>The rewatch.</span></h1><p>Keep the songs, scenes, and stories<br>you’ll come back to.</p></div><span class="login-footnote">Your cinema. Your cut.</span></section><section class="login-panel"><button class="login-theme" data-login-theme aria-label="Switch theme">${icon('sun-moon')}</button><div class="login-box"><div class="eyebrow">WELCOME TO YOUR CINEMA SPACE</div><h2>A story worth<br>coming back to.</h2><p class="muted">Sign in to keep your watch journal, rewatch meter, and favorite film moments together.</p>${signedIn?`<p class="signed-in-note">You’re signed in</p><a class="google-button home-link" href="/home">${icon('house')}Open my home</a>`:''}<button id="google-login" class="google-button" ${db?'':'disabled'}><span class="google-g">G</span>Continue with Google</button><p class="login-notice">${denied?'Request access below. You can enter after admin approval.':db?'Sign in with Google. New accounts can request access.':'Google sign-in is being set up. Please check back soon.'}</p>${denied?`<div class="access-request-status"><p role="status">${access.request_status==='pending'?'Your request is pending admin approval.':access.request_status==='declined'?'Your access request was declined.':'Your Google account is signed in.'}</p>${!access.request_status?'<button type="button" id="request-access" class="primary">Request access</button>':''}<button type="button" id="check-access">Check approval</button></div>`:''}${denied||signedIn?'<button id="switch-account" class="quiet">Sign out and use another account</button>':''}${adminWelcome()}<p id="login-error" role="alert"></p></div></section></main>`;
 createIcons({icons});
 document.querySelector('[data-login-theme]').onclick=()=>action('theme');
 document.querySelector('#request-access')?.addEventListener('click',async e=>{e.currentTarget.disabled=true;try{const {error}=await db.rpc('request_access');if(error)throw error;await refreshAccess();render();}catch(err){document.querySelector('#login-error').textContent=err.message;e.target.disabled=false;}});
 document.querySelector('#check-access')?.addEventListener('click',async e=>{e.currentTarget.disabled=true;try{await initialize();if(db&&user&&access.allowed){const savedFilters=await loadDiscoveryState(db,user.id);if(savedFilters){filters={...filters,...savedFilters.global_filters};reviewFilters={...reviewFilters,...savedFilters.swipe_filters};}}if(db&&user&&access.allowed)await loadLanguageInterests(db,user.id);if(access.allowed)await reloadCatalog();render();}catch(err){document.querySelector('#login-error').textContent=err.message;e.target.disabled=false;}});
 document.querySelector('#google-login').onclick=async()=>{try{await login();}catch(e){document.querySelector('#login-error').textContent=e.message;}};
 const switcher=document.querySelector('#switch-account');if(switcher)switcher.onclick=()=>action('logout');
}
 function adminView(){const page=adminPage(currentRoute());return `<section class="admin-page"><div class="eyebrow">ADMIN CONSOLE</div><h1>${adminPageTitle(currentRoute())}</h1><nav class="admin-mobile-pages" aria-label="Admin features">${adminPages.map(([id,label])=>`<a href="/admin/${id}" aria-current="${page===id?'page':'false'}">${label}</a>`).join('')}</nav>${page==='settings'?`<div id="admin-summary" role="status">Loading admin totals…</div><nav class="admin-settings-links" aria-label="Admin settings sections">${adminPages.filter(([id])=>id!=='settings').map(([id,label])=>`<a href="/admin/${id}">${esc(label)} <span aria-hidden="true">→</span></a>`).join('')}</nav><section class="admin-settings-panel"><h2>Registration</h2><p>Google users can request access. Approve them from Access requests.</p><p class="muted">${access.subscriber_enrollment?'Automatic admission is enabled.':'Admin approval is required. Existing subscribers keep access.'}</p><button data-action="enrollment" aria-pressed="${!!access.subscriber_enrollment}">${access.subscriber_enrollment?'Require admin approval':'Enable automatic admission'}</button></section>`:page==='languages'?'<div id="admin-language-access"></div>':page==='features'?'<div id="admin-feature-access"></div>':page==='recommendations'?'<div id="admin-recommendation-evidence"></div>':page==='requests'?'<div id="admin-requests"></div>':page==='subscribers'?'<div id="test-subscribers"></div>':page==='creators'?'<div id="admin-creators"></div>':'<div id="admin-database"></div>'}</section>`;}

function bind(){
 if(query&&db)void hydrateSearch(query,searchPage);
 const musicRoot=app.querySelector('#music-collection-root');if(musicRoot)mountMusicCollection(musicRoot,{catalog,library,save,esc,toast,preferredLanguages:languageInterests(user?.id)});
 const weekly=app.querySelector('#weekly-releases');if(weekly)mountWeeklyReleases(weekly);

 app.querySelector('[data-search-prev]')?.addEventListener('click',()=>{searchPage--;render();});app.querySelector('[data-search-next]')?.addEventListener('click',()=>{searchPage++;render();});
 app.querySelectorAll('[data-memory-title]').forEach(b=>b.onclick=()=>openTitleStatus(b.dataset.memoryTitle));
 app.querySelectorAll('[data-delete-review]').forEach(b=>b.onclick=async()=>{if(!b.dataset.confirm){b.dataset.confirm='true';b.textContent='Confirm delete review';return;}b.disabled=true;try{await save(b.dataset.deleteReview,{review:''});render();toast('Review deleted.');}catch(e){b.disabled=false;b.textContent='Delete review';delete b.dataset.confirm;toast(e.message);}});
 const sort=app.querySelector('[data-collection-sort]');if(sort)sort.onchange=()=>{collectionSort=sort.value;render();};
 app.querySelectorAll('[data-library-kind]').forEach(b=>b.onclick=()=>{collectionKind=b.dataset.libraryKind;render();});
 app.querySelectorAll('[data-collection-tab]').forEach(b=>b.onclick=()=>{collectionTab=b.dataset.collectionTab;render();app.querySelector(`[data-collection-tab="${collectionTab}"]`)?.focus();});
 const previewSelect=app.querySelector('#preview-role');if(previewSelect)previewSelect.onchange=()=>{previewRole=previewSelect.value||null;checkedFeature=null;render();};
 const languageRoot=app.querySelector('#admin-language-access');if(languageRoot&&access.role==='admin')mountLanguageAccess(languageRoot,{db,esc,onChange:async()=>{await reloadCatalog();}});
 const featureRoot=app.querySelector('#admin-feature-access');if(featureRoot&&access.role==='admin'&&(!previewRole||previewRole==='admin'))mountFeatureAccess(featureRoot,{db,esc,onChange:async()=>{await refreshAccess();checkedFeature=null;}});
 const profileSearch=app.querySelector('#profile-search-results');if(profileSearch)mountProfileSearch(profileSearch,{db,query,esc});
 const supportRoot=app.querySelector('#support-root');if(supportRoot)mountSupport(supportRoot,{db,userId:user?.id});
 const creatorRoot=app.querySelector('#creator-page-root');if(creatorRoot)mountCreatorPage(creatorRoot,{db,user,route:parseCreatorRoute('/insights',location.search)});
 const ownPosts=app.querySelector('#profile-posts');if(ownPosts&&db&&user){ownPosts.textContent='Loading your posts…';db.from('member_profiles').select('username').eq('user_id',user.id).maybeSingle().then(({data,error})=>{if(!ownPosts.isConnected)return;if(error||!data?.username){ownPosts.innerHTML='<p>Complete your profile to see your posts.</p><a href="/profile?tab=settings&panel=account">Profile settings</a>';return;}mountFollowingFeed(ownPosts,{db,esc,targetUsername:data.username,onTake:openTitleStatus});});}
 const feedRoot=app.querySelector('#following-feed');if(feedRoot)mountFollowingFeed(feedRoot,{db,esc,filters,languages:languageInterests(user?.id),onTake:async id=>{try{if(!catalog.some(m=>m.id===id)){const titles=await loadSavedTitles(db,[id]);catalog=[...catalog,...titles.filter(m=>matchesLanguageAccess(m))];}openRecommendation(id);}catch{toast('Could not load this title. Please try again.');}}});
 app.querySelectorAll('[data-profile-tab]').forEach(b=>b.onclick=()=>{profileTab=b.dataset.profileTab;if(profileTab==='settings')settingsTab='global';history.replaceState(null,'','/profile?tab='+profileTab);render();});
 app.querySelectorAll('[data-post-layout]').forEach(b=>b.onclick=()=>{try{savePostLayout(b.dataset.postLayout);render();}catch{toast('Could not save the layout in this browser.');}});
 app.querySelectorAll('[data-settings-tab]').forEach(b=>b.onclick=()=>{settingsTab=b.dataset.settingsTab;history.replaceState(null,'','/profile?tab=settings&panel='+settingsTab+(settingsTab==='account'?'&edit-profile=1':''));render();});
 const ownProfile=app.querySelector('#own-social-profile');if(ownProfile&&db&&user){ownProfile.innerHTML='<p role="status">Loading profile…</p>';db.from('member_profiles').select('username').eq('user_id',user.id).maybeSingle().then(({data,error})=>{if(!ownProfile.isConnected)return;if(error){ownProfile.innerHTML='<p>Could not load your profile. Please refresh to try again.</p>';return;}if(data?.username)mountSocialProfile(ownProfile,{db,user,allowed:access.allowed,toast,onLogin:()=>navigate('login'),username:data.username,onSignal:recordRecommendationSignal});else mountMemberProfile(ownProfile,{db,user,catalog,esc,toast});});}
 const memberProfile=app.querySelector('#member-profile-root');if(memberProfile)mountMemberProfile(memberProfile,{db,user,catalog,esc,toast,targetId:currentRoute().startsWith('#profile/')?currentRoute().slice(9):null});

 if(view==='admin'&&access.role==='admin'&&app.querySelector('#admin-creators'))mountCreatorAdmin(app.querySelector('#admin-creators'),{db,toast});
 if(view==='admin'&&access.role==='admin'&&app.querySelector('#admin-recommendation-evidence'))mountRecommendationEvidence(app.querySelector('#admin-recommendation-evidence'),{db,esc});
 if(view==='admin'&&access.role==='admin'&&app.querySelector('#admin-requests'))mountAccessRequests(app.querySelector('#admin-requests'),{db,esc,toast});
 if(view==='admin'&&access.role==='admin'&&app.querySelector('#test-subscribers'))mountTestSubscribers(app.querySelector('#test-subscribers'),{db,esc,toast,enrollment:access.subscriber_enrollment,showRequests:false,showSettings:false});
 const summary=app.querySelector('#admin-summary');if(summary&&db)db.rpc('admin_summary').then(({data,error})=>{if(!summary.isConnected)return;if(error){summary.textContent='Could not load admin totals.';return;}summary.innerHTML=Object.entries(data||{}).map(([label,count])=>`<button data-summary-category="${esc(label)}"><strong>${Number(count).toLocaleString()}</strong> ${esc(label)}</button>`).join('');summary.querySelectorAll('[data-summary-category]').forEach(button=>button.onclick=()=>openSummaryRecords(db,button.dataset.summaryCategory,esc));});
 const browseRoot=app.querySelector('#browse-films-root');if(browseRoot)mountPublicCinema(browseRoot,{db,catalog:preferredTitles(catalog),user,allowed:!!user&&access.allowed,library,save,login,esc,toast,onShare:shareStory,onWrite:openReview,onManage:openRecommendation,onTitle:movie=>{if(!catalog.some(m=>m.id===movie.id))catalog.push(movie);else Object.assign(catalog.find(m=>m.id===movie.id),movie);},onInteraction:(type,id,context)=>{track('recommendation',id,{...context,placement:'browse',interaction:type}).catch(()=>{});},globalFilters:filters,onRecommend:titles=>backgroundRecommend([...new Map([...catalog,...titles].map(m=>[m.id,m])).values()],{ids:preferredTitles(titles).map(m=>m.id),filters,library,events,excluded:[]}),embedded:true});
 const reviewSearch=app.querySelector('#review-search-root');if(reviewSearch)mountReviewSearch(reviewSearch,{db,catalog,library,esc,initial:/^[@#]/.test(query)?query:new URLSearchParams(currentRoute().split('?')[1]||'').get('q')||''});
 if(view==='library'&&collectionKind==='albums'&&app.querySelector('#album-collection-root'))mountCollectionRecommendations(app.querySelector('#album-collection-root'),{catalog:preferredTitles(catalog),library,save,esc,photo,detail,toast,rejectPick,initialType:'albums',showTypeTabs:false});
 if(view==='collection-recommend'&&app.querySelector('#collection-recommend-root'))mountCollectionRecommendations(app.querySelector('#collection-recommend-root'),{catalog:preferredTitles(catalog),library,save,esc,photo,detail:openRecommendation,toast,rejectPick});
 app.querySelectorAll('[data-journal-notes]').forEach(b=>b.onclick=()=>{storyTitle=b.dataset.journalNotes;navigate('storyboard');});
 app.querySelectorAll('[data-story-share]').forEach(b=>b.onclick=()=>shareStory(b.dataset.storyShare));
 if(app.querySelector('#storyboard-root'))mountStoryboard(app.querySelector('#storyboard-root'),{catalog,library,save,userId:user?.id,selected:storyTitle,esc,toast});
 if(view==='admin'&&access.role==='admin'&&app.querySelector('#admin-database'))mountAdminCatalog(app.querySelector('#admin-database'),{db,toast,onChange:reloadCatalog,catalog,userId:user.id,reviewQueue:adminPage(currentRoute())==='review-titles'});
 app.querySelector('.brand').onclick=e=>{e.preventDefault();navigate('discover');};
 app.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>navigate(b.dataset.view));
 app.querySelectorAll('a[data-outbound][data-title]').forEach(a=>a.onclick=()=>track(a.dataset.outbound,a.dataset.title,{url:a.href}).catch(()=>toast('Click logging unavailable.')));
 app.querySelectorAll('[data-feed-change]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{const choice=b.dataset.feedChange,id=b.dataset.feedId;await save(id,choice==='restore'?{...swipePatch('restore'),...(library[id]?.status==='never'?{status:'watchlist'}:{})}:choice==='save'?{...swipePatch('save'),...journalSavePatch()}:removeJournalPatch());render();toast(choice==='unsave'?'Removed from my journal. Your ratings and notes are kept.':'Preference saved.');if(choice==='save')recommendationPopup(id);}catch(e){b.disabled=false;toast(e.message);}});
 app.querySelectorAll('[data-journal-change]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{await save(b.dataset.journalId,b.dataset.journalChange==='remove'?removeJournalPatch():journalSavePatch());render();toast(b.dataset.journalChange==='remove'?'Removed from my journal. Your ratings and notes are kept.':'Restored to my journal.');}catch(e){b.disabled=false;toast(e.message);}});
 app.querySelectorAll('[data-detail]').forEach(b=>b.onclick=()=>view==='discover'?openRecommendation(b.dataset.detail):detail(b.dataset.detail));
 app.querySelectorAll('[data-review-kind]').forEach(b=>b.onclick=()=>{reviewFilters.kind=b.dataset.reviewKind;reviewSeen=[];render();});
 app.querySelectorAll('[data-swipe-status]').forEach(input=>input.onchange=()=>{reviewFilters.swipeStatus=Array.from(app.querySelectorAll('[data-swipe-status]:checked')).map(e=>e.dataset.swipeStatus);persistFilters();reviewSeen=[];recommendationState.key=null;});
 app.querySelectorAll('[data-discovery-filter]').forEach(select=>select.onchange=()=>{reviewFilters[select.dataset.discoveryFilter]=select.value;persistFilters();reviewSeen=[];recommendationState.key=null;render();});
 app.querySelectorAll('[data-mood]').forEach(b=>b.onclick=()=>{filters.mood=filters.mood===b.dataset.mood?'':b.dataset.mood;persistFilters();excluded=[];render();});
 app.querySelectorAll('[data-swipe-language]').forEach(b=>b.onclick=()=>{filters.language=b.dataset.swipeLanguage;filters.kind='movie';filters.genre='Any genre';filters.time='';excluded=[];render();});
 app.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{filters.kind=b.dataset.kind;homePickId=null;render();});
 app.querySelectorAll('[data-filter]').forEach(s=>s.onchange=()=>{filters[s.dataset.filter]=s.value;if(s.dataset.filter==='region'){localStorage.setItem('rewatch-region',s.value);if(!servicesForRegion(s.value).some(p=>p.name===filters.service))filters.service='Any service';}persistFilters();excluded=[];render();});
 app.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>action(b.dataset.action));
 const search=app.querySelector('#search');search.oninput=e=>{const pos=e.target.selectionStart;query=e.target.value;searchPage=0;render();const next=app.querySelector('#search');next.focus();try{next.setSelectionRange(pos,pos);}catch{}};
 const swipe=app.querySelector('#swipe-card');let start=null;
 if(swipe&&view==='swipe'){
  const clear=()=>{swipe.style.transform='';swipe.style.setProperty('--swipe-progress',0);swipe.classList.remove('dragging','drag-left','drag-right');};
  swipe.onpointerdown=e=>{if(pendingActions.has('title:'+active?.id)||e.button!==0||(e.target.closest('button,a,input,select,textarea,summary')&&!e.target.closest('.swipe-film-poster')))return;start={x:e.clientX,y:e.clientY,poster:e.target.closest('.swipe-film-poster')?.dataset.detail};swipe.setPointerCapture(e.pointerId);swipe.classList.add('dragging');};
  swipe.onpointermove=e=>{if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dy)>Math.abs(dx)*1.5&&Math.abs(dy)>20){start=null;clear();return;}swipe.style.transform=`translate3d(${dx*.8}px,0,0) rotate(${dx*.018}deg)`;swipe.style.setProperty('--swipe-progress',Math.min(Math.abs(dx)/100,1));swipe.classList.toggle('drag-left',dx<0);swipe.classList.toggle('drag-right',dx>0);};
  swipe.onpointerup=e=>{if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y,poster=start.poster;start=null;clear();if(poster&&Math.abs(dx)<8&&Math.abs(dy)<8){e.preventDefault();detail(poster);return;}if(Math.abs(dx)>75&&Math.abs(dx)>Math.abs(dy)*1.5)action(view==='swipe'?(dx>0?'interested-next':'next'):dx>0?'right-pick':'reject-pick');};
  swipe.onpointercancel=()=>{start=null;clear();};
  beginSwipeExposure(active);
 }

}
function openMobileMenu(){
 const dialog=document.createElement('dialog');dialog.className='mobile-menu-dialog';dialog.setAttribute('aria-label','Navigation menu');
 dialog.innerHTML='<button class="close" aria-label="Close navigation menu">×</button><h2>Your Rewatch</h2><nav>'+app.querySelector('.sidebar nav').innerHTML+'</nav><div>'+app.querySelector('.sidebar-bottom').innerHTML+'</div>';
 document.body.append(dialog);dialog.showModal();createIcons({icons});
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.querySelector('.close').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
 dialog.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{dialog.close();navigate(b.dataset.view);});
 dialog.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{dialog.close();action(b.dataset.action);});
}
async function action(a){if(a==='mobile-menu'){openMobileMenu();return;}if(a==='theme'){document.documentElement.dataset.theme=document.documentElement.dataset.theme==='light'?'dark':'light';localStorage.setItem('rewatch-theme',document.documentElement.dataset.theme);return;}const lockKey=['next','interested-next','hide','reject-pick','right-pick','watch','rewatch'].includes(a)?'title:'+active?.id:a;if(pendingActions.has(lockKey)){toast('That action is still saving. Please wait a moment.');return;}pendingActions.add(lockKey);try{
 if(a==='toggle-menu'){sidebarCollapsed=!sidebarCollapsed;render();app.querySelector('.menu-toggle')?.focus();}
 if(a==='enrollment'){if(access.role!=='admin')throw new Error('Admin access required');await setEnrollment(!access.subscriber_enrollment);render();toast(access.subscriber_enrollment?'Google subscriber registration opened.':'New subscriber registration closed.');}
 if(a==='theme'){document.documentElement.dataset.theme=document.documentElement.dataset.theme==='light'?'dark':'light';localStorage.setItem('rewatch-theme',document.documentElement.dataset.theme);}
 if(a==='login')await login();
 if(a==='profile')navigate('profile');
 if(a==='logout'){const {error}=await db.auth.signOut();if(error)throw error;location.href='/login';}
 if(a==='refresh'){const b=app.querySelector('[data-action="refresh"]');if(b){b.disabled=true;b.classList.add('refreshing');}try{await initialize();if(db&&user&&access.allowed){const savedFilters=await loadDiscoveryState(db,user.id);if(savedFilters){filters={...filters,...savedFilters.global_filters};reviewFilters={...reviewFilters,...savedFilters.swipe_filters};}}if(db&&user&&access.allowed)await loadLanguageInterests(db,user.id);if(db&&!location.pathname.startsWith('/profile/'))await reloadCatalog({refreshMusic:false});if(!document.querySelector('dialog[open]'))render();toast('Catalog and journal refreshed.');}finally{if(b){b.disabled=false;b.classList.remove('refreshing');}}}
 if(a==='review-next'&&active){reviewSeen.push(active.id);render();window.scrollTo(0,0);}
 if(a==='review-previous'){const id=reviewSeen.pop();render();if(id)openTitleStatus(id);}
 if(a==='return-admin'){previewRole=null;checkedFeature=null;navigate('admin');return;}
 if(a==='recommend-filters'){openRecommendationFilters();return;}
 if(a==='clear-home'){homeRequest=null;homePickId=null;filters=clearRecommendationSelections(filters.region);persistFilters();excluded=[];render();}
 if(a==='right-pick'&&active){const id=active.id;await track('recommendation_helpful',id,{...filters,placement:'home',reason:'right_suggestion'});homePickId=id;const feedbackButton=app.querySelector('[data-action="right-pick"]');if(feedbackButton){feedbackButton.textContent='Right movie · saved';feedbackButton.setAttribute('aria-pressed','true');}enjoyRecommendation(catalog.find(movie=>movie.id===id)||{kind:'movie'});}
 if(a==='another-pick'&&active){excluded.push(active.id);homePickId=null;render();}
 if(a==='reset'){filters={...filters,service:'Any service',genre:'Any genre',language:'Any language',time:'',kind:'all'};homeRequest={...filters};homePickId=null;recommendationState.key=null;excluded=[];render();}
 if(['next','interested-next','hide'].includes(a)&&active){
  const id=active.id,choice=a==='next'?(view==='swipe'?'hide':'later'):a==='interested-next'?'interested':'hide';
  if(view==='swipe'){finishSwipeExposure(choice);swipeSessionSeen.add(id);if(swipeSessionSeen.size%5===0)void fillCandidates(effectiveFilters(filters,reviewFilters),true);}
  if(view==='swipe')lastSwipeSkip=choice==='hide'?id:null;
  const saving=save(id,swipePatch(choice),{optimistic:true,swipeAction:view==='swipe'?choice:null});
  let failure=null;saving.catch(error=>{failure=error;});
  swipeBuffer.consume(id);void persistQueue(db,user?.id,queueFingerprint(),swipeBuffer.rows);
  const card=app.querySelector('.swipe-stage .swipe-film');
  if(card&&choice!=='hide'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)await card.animate([{transform:'translateX(0) rotate(0)',opacity:1},{transform:`translateX(${choice==='later'?'-':''}110%) rotate(${choice==='later'?'-':''}12deg)`,opacity:0}],{duration:140,easing:'ease-out',fill:'forwards'}).finished.catch(()=>{});
  render();if(view==='swipe')window.scrollTo(0,0);
  if(failure){toast('Could not save your swipe. Please try again.');return;}
  saving.then(()=>{track('journal_update',id,{swipe_action:choice}).catch(()=>{});}).catch(()=>{render();toast('Could not save your swipe. The movie is available again.');});
 }
 if(a==='reject-pick'&&active){await rejectPick(active.id,'home');homePickId=null;render();}
 if(a==='recommend'){profileTab='recommend';goRoute('/profile?tab=recommend',{notify:false});view='profile';recommendationState.key=null;if(homePickId&&!excluded.includes(homePickId))excluded.push(homePickId);homeRequest={...filters};homePickId=null;render();if(active)track('recommendation',active.id,{...filters,placement:'home'}).catch(()=>{});app.querySelector('.hero')?.scrollIntoView({behavior:'smooth',block:'center'});}
 if(a==='watch'&&active){await save(active.id,{status:'watchlist',...journalSavePatch()});render();toast('Added to Want to watch.');}
 if(a==='rewatch'&&active&&view==='swipe'){detail(active.id);return;}
 if(a==='rewatch'&&active){const next=!library[active.id]?.rewatch;await save(active.id,{rewatch:next,...(!next&&library[active.id]?.rewatch_meter>=4?{rewatch_meter:null}:{})});await track(next?'rewatch_saved':'rewatch_removed',active.id);app.querySelectorAll('[data-action=rewatch]').forEach(b=>{b.classList.toggle('is-saved',next);b.setAttribute('aria-pressed',String(next));b.setAttribute('aria-label',next?'Remove rewatch':'Add rewatch');});toast(next?'Added to your rewatch list.':'Removed from your rewatch list.');}
 if(a==='review'&&active){if(view==='swipe'){detail(active.id);document.querySelector('#quick-review-text')?.focus();}else openReview(active.id);}
 if(['rate','take'].includes(a)&&active){if(view==='discover')openRecommendation(active.id);else detail(active.id);}
 }catch(e){toast(e.message);}finally{pendingActions.delete(lockKey);}}
document.addEventListener('keydown',e=>{if(currentRoute()==='#login'||(!designPreview&&(!user||!access.allowed))||view!=='swipe'||document.querySelector('dialog[open]')||e.target.closest('input,textarea,select,button'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();action(e.key==='ArrowLeft'?'next':'interested-next');}});
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target||a.hasAttribute('download'))return;const u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname.startsWith('/profile/'))return;if(/^\/(home|login|music|upcoming|browse|swipe|library|rewatch|journal|storyboard|cuts|profile|insights|community|admin|support|film|review|review-search|collection-recommend)(\/|$)/.test(u.pathname)){e.preventDefault();goRoute(u.pathname+u.search);}});
window.addEventListener('popstate',()=>{view=viewFromHash();if(view==='profile'){const q=new URLSearchParams(location.search);profileTab=q.get('tab')||'profile';settingsTab=q.get('panel')||'global';}query='';searchPage=0;render();window.scrollTo(0,0);});
window.addEventListener('hashchange',()=>{normalizeLegacyRoute();view=viewFromHash();if(view==='profile'){const q=new URLSearchParams(location.search);profileTab=q.get('tab')||'profile';settingsTab=q.get('panel')||'global';}query='';searchPage=0;render();window.scrollTo(0,0);});
document.documentElement.dataset.theme=localStorage.getItem('rewatch-theme')||'dark';
window.addEventListener('rewatch-load-warning',e=>toast(e.detail));
if(sessionStorage.getItem('rewatch-signing-in')){const boot=document.querySelector('#boot-message');if(boot)boot.textContent='Signing into Rewatch…';}
try{await initialize();if(db&&user&&access.allowed){const savedFilters=await loadDiscoveryState(db,user.id);if(savedFilters){filters={...filters,...savedFilters.global_filters};reviewFilters={...reviewFilters,...savedFilters.swipe_filters};}}if(db&&user&&access.allowed)await loadLanguageInterests(db,user.id);if(db&&user&&access.allowed&&!location.pathname.startsWith('/profile/')){await refreshLanguagePolicy(db);let cached=await loadSavedTitles(db,Object.keys(library));if(!cached?.length){cached=await loadSavedTitles(db,Object.keys(library));if(!cached.length)cached=await loadTitleCatalog(db,{firstPageOnly:true});}if(Array.isArray(cached)&&cached.length){catalog=attachSoundtrackCredits(cached.filter(m=>matchesLanguageAccess(m)),musicCatalog);catalogLoading=false;appReady=true;render();const account=user.id;reloadCatalog({refreshMusic:false}).then(()=>{if(user?.id===account&&!document.querySelector('dialog[open]')&&view!=='admin'&&view!=='review')render();}).catch(()=>toast('Showing cached titles. Refresh will retry the latest catalog.'));}else{catalogLoading=true;appReady=true;render();await reloadCatalog({refreshMusic:false});}}}catch(e){toast(`Could not load your account or master catalog: ${e.message}`);}finally{catalogLoading=false;}
try{const response=!db?await fetch('/telugu-catalog.json'):null;if(response?.ok&&response.headers.get('content-type')?.includes('application/json')){const payload=await response.json();if(Array.isArray(payload.movies)){catalog=[...new Map([...catalog,...payload.movies].map(m=>[m.id,m])).values()];importInfo=payload;}}}catch(e){toast('The Telugu catalog could not be loaded. Showing available titles.');}
if(user&&access.allowed&&shouldRestoreSignIn(location.pathname)){
 const entryReturn=sessionStorage.getItem('rewatch-entry-return');if(entryReturn){sessionStorage.removeItem('rewatch-entry-return');history.replaceState(null,'',safeSignInReturn(entryReturn));view=viewFromHash();}
 const profileReturn=sessionStorage.getItem('rewatch-profile-return');if(profileReturn&&parseProfileRoute(profileReturn.split('?')[0])&&!parseProfileRoute(profileReturn.split('?')[0]).invalid){sessionStorage.removeItem('rewatch-profile-return');history.replaceState(null,'',profileReturn);}
 const pending=sessionStorage.getItem('rewatch-login-save'),back=sessionStorage.getItem('rewatch-login-return');
 if(pending){try{await save(pending,journalSavePatch());sessionStorage.removeItem('rewatch-login-save');toast('Saved to your journal.');}catch{toast('Could not save this title. Please try again from its page.');}}
 if(back?.startsWith('#film/')||back==='#browse'){sessionStorage.removeItem('rewatch-login-return');goRoute(back,{replace:true,notify:false});view=viewFromHash();}
}
if(user&&access.allowed){for(const key of ['rewatch-entry-return','rewatch-profile-return','rewatch-login-return','rewatch-login-save'])sessionStorage.removeItem(key);}
if(db&&user&&access.allowed){void hydrateQueue().catch(()=>toast('Your saved queue could not load. Finding fresh recommendations.'));}
appReady=true;sessionStorage.removeItem('rewatch-signing-in');
render();
if(user&&access.allowed)void ensureProfileSetup({db,user,toast}).then(()=>setTimeout(()=>showNewFeatureGuide(user.id),400));

async function reloadCatalog({refreshMusic=true}={}){releaseTitleLoads.clear();const account=user?.id;try{await refreshLanguagePolicy(db);}catch(error){catalog=[];document.querySelectorAll('dialog[open]').forEach(d=>d.close());render();throw error;}if(catalog.some(m=>!matchesLanguageAccess(m))){catalog=catalog.filter(m=>matchesLanguageAccess(m));document.querySelectorAll('dialog[open]').forEach(d=>d.close());render();}const [titles]=await Promise.all([loadTitleCatalog(db,{firstPageOnly:true}),refreshMusic?refreshMusicCatalog(db,{userId:account}):Promise.resolve()]).catch(error=>{catalog=[];document.querySelectorAll('dialog[open]').forEach(d=>d.close());render();throw error;});if(user?.id!==account)return;void writeDeviceCache(account,'catalog-trailers-v1',titles);const saved=await loadSavedTitles(db,Object.keys(library));catalog=attachSoundtrackCredits([...new Map([...titles,...saved].map(m=>[m.id,m])).values()],musicCatalog);for(const entry of Object.values(library))if(entry.director_cuts)entry.director_cuts=entry.director_cuts.map(hydrateMusicMoment);}
const {createCatalogRefresh}=await import('./catalog-refresh.js');
let catalogInteraction=0,catalogDirtyRoute=null,lastCatalogInteraction=Date.now();
for(const event of ['pointerdown','keydown','scroll','input','change'])document.addEventListener(event,e=>{
 catalogInteraction++;lastCatalogInteraction=Date.now();
 if(['input','change'].includes(event)&&e.target?.matches('input,textarea,select,[contenteditable]'))catalogDirtyRoute=location.href;
},{capture:true,passive:true});
const refreshVisibleCatalog=createCatalogRefresh({
 context:()=>`${user?.id}:${location.href}:${catalogInteraction}`,
 eligible:()=>!!(db&&user&&access.allowed&&!document.hidden&&['discover','browse','upcoming'].includes(view)&&!query&&catalogDirtyRoute!==location.href&&Date.now()-lastCatalogInteraction>30000&&!document.querySelector('dialog[open],[role="dialog"],video:not([paused])')&&!document.activeElement?.matches('input,textarea,select,[contenteditable]')),
 load:async()=>{const [titles,saved]=await Promise.all([loadTitleCatalog(db,{firstPageOnly:true}),loadSavedTitles(db,Object.keys(library))]);return [...new Map([...titles,...saved].map(m=>[m.id,m])).values()];},
 render:titles=>{const position=window.scrollY;releaseTitleLoads.clear();catalog=attachSoundtrackCredits(titles,musicCatalog);void writeDeviceCache(user.id,'catalog-trailers-v1',titles);render();window.scrollTo({top:position,behavior:'instant'});},
});
window.addEventListener('focus',refreshVisibleCatalog);
document.addEventListener('visibilitychange',refreshVisibleCatalog);
setInterval(refreshVisibleCatalog,30000);

document.addEventListener('click',async e=>{const b=e.target.closest?.('[data-poster-take]');if(!b)return;e.preventDefault();e.stopPropagation();if(db&&(!user||!access.allowed)){navigate('login');return;}try{await openRecommendation(b.dataset.posterTake);}catch{toast('Could not open this title. Please try again.');}},true);

// Policy checks also cover public routes and open details; admin recovery remains available.
let languageCheck=false;
async function checkLanguageAccess(){if(designPreview||!db||languageCheck)return;languageCheck=true;const before=JSON.stringify(languagePolicy());try{await refreshLanguagePolicy(db);if(before!==JSON.stringify(languagePolicy())){catalog=[];document.querySelectorAll('dialog[open]').forEach(d=>d.close());await reloadCatalog();render();}}catch{catalog=[];document.querySelectorAll('dialog[open]').forEach(d=>d.close());render();}finally{languageCheck=false;}}
setInterval(checkLanguageAccess,15000);window.addEventListener('focus',checkLanguageAccess);

function homeFeed(name){return `<section class="social-home"><header class="feed-heading"><div><span class="eyebrow">REWATCH</span><h1>Your cinema, together.</h1><p class="muted">Welcome back, ${esc(name)}.</p></div></header><section id="following-feed" aria-label="Your Reviews and community Reviews"></section><section id="weekly-releases" class="weekly-releases"></section></section>`;}
function profileHub(name,picks){
 const q=new URLSearchParams(location.search);profileTab=q.get('tab')||'profile';if(q.has('panel'))settingsTab=q.get('panel');
 if(!['profile','journal','posts','reviews','rewatch','moments','recommend','settings'].includes(profileTab))profileTab='profile';
 const entries=preferredTitles(catalog).filter(m=>profileTab==='reviews'?!!library[m.id]?.review?.trim():library[m.id]?.rewatch).sort((a,b)=>reviewDate(b.id)-reviewDate(a.id)||a.title.localeCompare(b.title));
 return `<section class="profile-hub"><header>${profileTab==='profile'?'':`<span class="avatar">${esc(name[0].toUpperCase())}</span><h1>${esc(name)}</h1><a href="/profile?edit-profile=1&tab=settings&panel=account">Edit profile &amp; sharing</a>`}${profileTab==='profile'?'':`<a class="profile-settings-icon" href="/profile?tab=settings" aria-label="Open settings" title="Settings">${icon('menu')}</a>`}</header><nav class="profile-tabs" aria-label="Profile sections">${[['profile','Profile'],['journal','My journal'],['reviews','Reviews'],['rewatch','Rewatch'],['recommend','Recommend']].map(([id,label])=>`<button data-profile-tab="${id}" aria-pressed="${profileTab===id}">${label}</button>`).join('')}</nav>${profileTab==='posts'?'<div id="profile-posts"></div>':['meter','moments'].includes(profileTab)?personalMemoriesPage(profileTab):profileTab==='profile'?'<div id="own-social-profile"></div>':profileTab==='journal'?collection('library'):profileTab==='settings'?`<div class="settings-layout"><nav aria-label="Settings sections">${[['global','Global filters'],['swipe','Swipe filters'],['layout','Post layout'],['account','Profile & privacy'],['guide','App guide']].map(([id,label])=>`<button data-settings-tab="${id}" aria-pressed="${settingsTab===id}">${label}</button>`).join('')}<a href="/support">Support</a>${showAdminUI()?'<a href="/admin">Admin settings</a>':''}</nav><div class="settings-content">${settingsTab==='layout'?postLayoutSettings():settingsTab==='guide'?appGuide():settingsTab==='account'?'<div id="member-profile-root"></div>':settingsTab==='swipe'?`<h2>Swipe filters</h2><label>Type<select data-discovery-filter="kind"><option value="all">All titles</option>${[['movie','Movies'],['tv','Shows'],['anime','Anime']].map(([v,l])=>`<option value="${v}" ${reviewFilters.kind===v?'selected':''}>${l}</option>`).join('')}</select></label><p class="muted">Fine-tune the titles in your queue.</p><fieldset class="swipe-status-options"><legend>Show titles by status</legend>${[['new','New titles'],['watchlist','Want to watch'],['watched','Watched'],['never','Not interested'],['unwatched','Never watched']].map(([v,l])=>`<label><input type="checkbox" data-swipe-status="${v}" ${(Array.isArray(reviewFilters.swipeStatus)?reviewFilters.swipeStatus:reviewFilters.swipeStatus==='all'?['new','watchlist','watched','never','unwatched']:[reviewFilters.swipeStatus||'new']).includes(v)?'checked':''}> ${l}</label>`).join('')}</fieldset><p class="small">Selecting a saved status lets you revisit those titles without changing your saved choices.</p><div class="discovery-filter-row">${discoveryFilterFields(catalog,reviewFilters,esc)}</div><button class="primary" data-view="swipe">Save &amp; open Swipe</button>`:`<h2>Global filters</h2><div id="profile-filter-controls"></div><p class="muted">Your preferences for discovery across Rewatch.</p>${globalFilterSettings()}`}</div></div>`:profileTab==='recommend'?`<div class="profile-recommend"><div class="recommend-toolbar"><h2>Recommended for you</h2><button data-action="recommend-filters">${icon('sliders-horizontal')} Filters</button></div>${picks.length?hero(picks[0]):recommendationState.pending?'<p role="status">Finding your movie…</p>':'<p>No matching titles. Clear or adjust your filters.</p>'}<a href="/insights">Explore your creator connections</a></div>`:` <div class="movie-grid">${entries.map(m=>`<article class="${profileTab==='reviews'?'profile-review-card':''}">${card(m)}<button class="quiet" data-memory-title="${esc(m.id)}">${icon('heart')} ${library[m.id]?.storyboard?.memory?'Your moment':'Add a moment'}</button>${profileTab==='reviews'?`<p class="profile-review">${esc(library[m.id].review)}</p><button type="button" class="quiet" data-delete-review="${esc(m.id)}">Delete review</button>`:''}</article>`).join('')||'<p>Your titles will appear here after you save Your Take.</p>'}</div>`}</section>`;
}

async function fillCandidates(selection,more=false){
 if(!db||!user||!access.allowed)return;
 if(candidateRequest){if(more)candidateExpandRequested=selection;return;}
 const key=JSON.stringify(selection);if(candidateFilterKey!==key){candidateFilterKey=key;candidateCursor='';candidateDone=false;}else if(!more)return;
 if(candidateDone)return;
 const account=user.id;candidateRequest=loadCandidateBatch(db,selection,candidateCursor);
 try{const batch=await candidateRequest;batch.rows=await attachMoodEvidence(db,batch.rows);if(user?.id!==account||candidateFilterKey!==key)return;candidateCursor=batch.cursor;candidateDone=batch.done;
 if(batch.rows.length){catalog=[...new Map([...catalog,...batch.rows].map(m=>[m.id,m])).values()];if(['swipe','profile'].includes(view)&&!document.querySelector('dialog[open]'))render();}
 }catch{toast('Could not refresh upcoming cards. Your ready queue is still available.');}finally{candidateRequest=null;if(candidateExpandRequested){const queued=candidateExpandRequested;candidateExpandRequested=null;void fillCandidates(queued,true);}}
}
async function hydrateQueue(){
 const account=user.id,fingerprint=queueFingerprint();const ids=await readQueue(db,account,fingerprint);if(!ids.length||user?.id!==account)return;
 const rows=await loadSavedTitles(db,ids);if(user?.id!==account||queueFingerprint()!==fingerprint)return;
 const byId=new Map(rows.map(m=>[m.id,m]));const ordered=ids.map(id=>byId.get(id)).filter(Boolean);catalog=[...new Map([...catalog,...ordered].map(m=>[m.id,m])).values()];
 swipeBuffer.replace(ordered,effectiveFilters(filters,reviewFilters));if(['swipe','profile'].includes(view)&&!document.querySelector('dialog[open]'))render();
}

async function hydrateSearch(term,page){
 const key=JSON.stringify([term,page]);if(lastSearchRequest===key)return;lastSearchRequest=key;
 try{const rows=await searchCatalogPage(db,term,page);if(query!==term||searchPage!==page)return;catalog=[...new Map([...catalog,...rows].map(m=>[m.id,m])).values()];render();}catch{toast('Global search could not load. Please retry.');lastSearchRequest='';}
}

function mountRouteNavigation(){
 if(!user||!access.allowed)return;
 const nav=document.createElement('nav');nav.className='route-nav';nav.setAttribute('aria-label','Main navigation');
 nav.innerHTML=[['home','Home','house'],['swipe','Swipe','gallery-horizontal-end'],['create-vibe','Create','plus'],['browse','Search','search'],['profile','Profile','user-round']].map(([path,label,glyph])=>path==='create-vibe'?`<button data-create-vibe aria-label="Create">${icon(glyph)}<span>Create</span></button>`:`<a href="/${path}">${icon(glyph)}<span>${label}</span></a>`).join('');app.append(nav);createIcons({icons});
}

function globalFilterSettings(){return `<div class="filter-row"><label>Genre<select data-filter="genre">${options(['Any genre',...new Set(catalog.flatMap(m=>m.genres||[]))],filters.genre)}</select></label><label>Language<select data-filter="language">${options(['Any language',...languageChoices(catalog.flatMap(availableAudio)).map(languageLabel)],filters.language)}</select></label></div>${streamingFilters()}`;}

function reviewDate(id){const stamp=library[id]?.review_updated_at||events.filter(e=>e.title_id===id&&e.type==='journal_update').map(e=>e.created_at).sort().at(-1);return Date.parse(stamp)||0;}

document.addEventListener('click',e=>{if(e.target.closest('[data-create-vibe]')){if(!user||!access.allowed){location.href='/login';return;}openCreateChooser({db,esc,onCreated:()=>{location.href='/home';}});}});

document.addEventListener('click',e=>{if(e.target.closest('[data-open-release-guide]'))openReleaseGuide(user?.id);});
