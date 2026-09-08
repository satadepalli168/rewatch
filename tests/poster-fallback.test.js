import test from 'node:test';
import assert from 'node:assert/strict';
import {imageUrl} from '../src/catalog.js';
import {installPosterFallbacks} from '../src/poster-fallback.js';
test('TMDB poster paths have one slash and uploaded HTTPS images remain intact',()=>{
 assert.equal(imageUrl('/poster.jpg'),'https://image.tmdb.org/t/p/w500/poster.jpg');
 assert.equal(imageUrl('poster.jpg',true),'https://image.tmdb.org/t/p/original/poster.jpg');
 assert.equal(imageUrl('https://example.com/upload.jpg'),'https://example.com/upload.jpg');
});
test('asynchronous poster failures use one local fallback without retry loops',()=>{
 let handler;installPosterFallbacks({addEventListener(type,fn,capture){assert.equal(type,'error');assert.equal(capture,true);handler=fn;}});
 const img={tagName:'IMG',dataset:{},alt:'A film poster',src:'broken.jpg',removeAttribute(){}};
 handler({target:img});assert.equal(img.src,'/poster-unavailable.svg');assert.match(img.alt,/image unavailable/);
 img.src='failed-fallback';handler({target:img});assert.equal(img.src,'failed-fallback');
});
