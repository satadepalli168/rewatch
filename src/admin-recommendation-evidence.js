const layers=[
 ['Signals','Live','Impressions, swipes, watchlist, rewatch, ratings, skips, dwell, follows, shares and session mood.'],
 ['Baseline','Live','Popularity and content-based candidates provide the measurable control.'],
 ['Retrieval','Data ready','Versioned user/item embeddings and an ANN index are provisioned; activation requires trained embeddings and offline uplift.'],
 ['Ranking','Evaluation gate','User, item, context and session features must beat the baseline without leakage before activation.'],
 ['Reranking','Live heuristic','Suppression and diversity rules run today; novelty and constraint metrics are recorded for model comparison.'],
 ['GenAI','Planned','Natural-language mood parsing stays off until intent and grounded-explanation evaluations pass.'],
 ['Experiments','Data ready','Control/treatment assignment and outcome metrics are versioned; no uplift is claimed without a completed test.'],
 ['Production','Live','Latency, cache and error evidence is summarized here; every model version keeps a rollback target.'],
];
const metric=(name,value,help)=>`<article><span>${name}</span><strong>${value==null?'Awaiting data':value}</strong><small>${help}</small></article>`;
export async function mountRecommendationEvidence(root,{db,esc}){
 root.innerHTML='<p role="status">Loading recommendation evidence…</p>';
 const {data,error}=await db.rpc('admin_recommendation_evidence');
 if(error){root.innerHTML=`<section class="recommendation-evidence"><h2>Recommendation system</h2><p role="alert">Evidence storage is awaiting its database migration.</p>${layerTable(esc)}</section>`;return;}
 const m=data?.metrics||{},ops=data?.operations||{};
 root.innerHTML=`<section class="recommendation-evidence"><header><div><h2>Recommendation evidence</h2><p>One strategy from candidate retrieval through reranking. Metrics are observational until an experiment reaches its decision gate.</p></div><span class="evidence-status">${esc(data?.active_model||'content-v1')}</span></header><div class="evidence-metrics">${metric('Impressions',m.impressions,'Last 30 days')}${metric('Interested rate',m.interested_rate==null?null:`${Number(m.interested_rate).toFixed(1)}%`,'Interested ÷ impressions')}${metric('Save rate',m.save_rate==null?null:`${Number(m.save_rate).toFixed(1)}%`,'Watchlist saves ÷ impressions')}${metric('p95 retrieval',ops.p95_ms==null?null:`${Number(ops.p95_ms).toFixed(0)} ms`,'Recorded recommendation requests')}${metric('Cache hit rate',ops.cache_hit_rate==null?null:`${Number(ops.cache_hit_rate).toFixed(1)}%`,'Queue/cache requests')}${metric('Active users',m.users,'Signal-producing users')}</div>${layerTable(esc)}<p class="muted small">Signal retention: 180 days. Reviews, journal notes, email addresses and moment text are excluded from recommendation events.</p></section>`;
}
function layerTable(esc){return `<div class="evidence-layers">${layers.map(([name,status,description])=>`<article><div><strong>${esc(name)}</strong><span>${esc(status)}</span></div><p>${esc(description)}</p></article>`).join('')}</div>`;}
