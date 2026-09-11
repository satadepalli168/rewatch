/** Ranking signal priority (highest → lowest):
 * rewatch favorites → interested → saved/collection → similar (genre/lang/cast/dir)
 * → song favorites → other interactions.
 * “Not the right recommendation” corrects taste globally across moods. */
export const SIGNAL_PRIORITY={
 rewatch:1,
 interested:2,
 saved:3,
 similar:4,
 songs:5,
 other:6,
 contentRewatchMultiplier:6,
 contentInterestedMultiplier:4,
 contentSavedMultiplier:2,
 contentRewatchCap:6,
 contentInterestedCap:4.5,
 contentSavedCap:3,
};
export const RECOMMENDATION_WEIGHTS={
 personalTaste:.38,
 moodFit:.18,
 genreAffinity:.14,
 context:.08,
 quality:.10,
 discovery:.07,
 diversity:.05,
};
export const RECOMMENDATION_CONFIG={
 recentDays:7,
 recentWatchDays:14,
 richHistory:28,
 diversityPool:80,
 diversityHead:18,
 scarcityThreshold:3,
};
export const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
