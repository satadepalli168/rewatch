export const RECOMMENDATION_WEIGHTS={personalTaste:.30,moodFit:.25,genreAffinity:.15,context:.10,quality:.10,discovery:.05,diversity:.05};
export const RECOMMENDATION_CONFIG={recentDays:7,recentWatchDays:2,richHistory:40,diversityPool:120,diversityHead:24,scarcityThreshold:3};
export const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
