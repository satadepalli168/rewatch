import test from 'node:test';
import assert from 'node:assert/strict';
import {matchesTitleKind} from '../src/title-category.js';
import {matchesDiscoveryFilters} from '../src/discovery-filters.js';
test('anime is independent of film/show and is explicitly curated',()=>{
 const movie={kind:'movie',genres:['Anime','Animation'],year:2020},show={...movie,kind:'tv'};
 assert(matchesTitleKind(movie,'anime'));assert(matchesTitleKind(show,'anime'));
 assert(matchesTitleKind(show,'tv'));assert(!matchesTitleKind(show,'movie'));
 assert(!matchesTitleKind({kind:'movie',genres:['Animation'],language:'Japanese'},'anime'));
 assert(matchesDiscoveryFilters(movie,{category:'anime'}));
 assert(!matchesDiscoveryFilters({kind:'movie',genres:['Drama']},{category:'anime'}));
});
