import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validRating,ratingSlider} from '../src/rating.js';
import {applyTastePatch} from '../src/taste.js';
import {publishedPayload} from '../src/public-cinema.js';
test('all quarter ratings survive journal and publication validation',()=>{
 for(let r=0.25;r<=5;r+=0.25){assert.ok(validRating(r));assert.equal(applyTastePatch({},{rating:r}).rating,r);assert.equal(publishedPayload({review:'Review',meter:4,rating:r}).rating,r);}
 for(const r of [0,-1,5.25,3.3,NaN,Infinity]){assert.ok(!validRating(r));assert.throws(()=>applyTastePatch({},{rating:r}));assert.throws(()=>publishedPayload({review:'Review',meter:4,rating:r}));}
 assert.equal(applyTastePatch({rating:3.75},{rating:null}).rating,null);
});
test('slider preserves fractional value and has accessible quarter-point bounds',()=>{
 const html=ratingSlider(3.75);assert.match(html,/min="0.25" max="5" step="0.25"/);assert.match(html,/3.75 \/ 5/);assert.match(html,/name="rating" value="3.75"/);assert.match(ratingSlider(null),/Not rated/);
});

test('rating descriptions cover quarter-point scores without losing precision',async()=>{
 const {ratingLabel}=await import('../src/rating.js');
 for(const [score,label] of [[0.25,'Bad'],[1,'Bad'],[1.25,'Fair'],[2.5,'Good'],[3.75,'Great'],[4.25,'Excellent'],[5,'Excellent'],[null,'Not rated']])assert.equal(ratingLabel(score),label);
 assert.match(ratingSlider(3.75),/3.75 out of 5, Great/);
});
