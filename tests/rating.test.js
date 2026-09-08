import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validRating,ratingSlider} from '../src/rating.js';
import {applyTastePatch} from '../src/taste.js';
import {publishedPayload} from '../src/public-cinema.js';
test('all quarter ratings survive journal and publication validation',()=>{
 for(let r=0.25;r<=5;r+=0.25){assert.ok(validRating(r));assert.equal(applyTastePatch({},{rating:r}).rating,r);assert.equal(publishedPayload({review:'Review',meter:4,rating:r}).rating,r);}
 for(const r of [-1,5.25,3.3,NaN,Infinity]){assert.ok(!validRating(r));assert.throws(()=>applyTastePatch({},{rating:r}));assert.throws(()=>publishedPayload({review:'Review',meter:4,rating:r}));}
 assert.equal(applyTastePatch({rating:3.75},{rating:null}).rating,null);
});
test('slider preserves fractional value and has accessible quarter-point bounds',()=>{
 const html=ratingSlider(3.75);assert.match(html,/min="0" max="5" step="0.25"/);assert.match(html,/3.75 \/ 5/);assert.match(html,/name="rating" value="3.75"/);assert.match(ratingSlider(null),/Not rated/);
});

test('rating descriptions cover quarter-point scores without losing precision',async()=>{
 const {ratingLabel}=await import('../src/rating.js');
 for(const [score,label] of [[0.25,'Unwatchable'],[1,'Terrible'],[1.25,'Awful'],[2.5,'Average'],[3.75,'Very Good'],[4.25,'Exceptional'],[5,'Masterpiece'],[null,'Not rated']])assert.equal(ratingLabel(score),label);
 assert.match(ratingSlider(3.75),/3.75 out of 5, Very Good/);
});

test('every quarter point has its own label and description',async()=>{const {ratingScale,ratingDescription}=await import('../src/rating.js');assert.equal(ratingScale.length,20);assert.equal(new Set(ratingScale.map(r=>r[1])).size,20);for(let n=0.25;n<=5;n+=0.25)assert.ok(ratingDescription(n));assert.equal(ratingDescription(4.75),'Nearly flawless masterpiece');assert.match(ratingSlider(5),/5.00 \/ 5 · Masterpiece/);});

test('zero is an explicit non-rating and never a displayed star score',async()=>{const {personalRating,ratingLabel,parseRating}=await import('../src/rating.js');assert.ok(validRating(0));assert.equal(parseRating('0'),0);assert.equal(parseRating(''),null);assert.equal(applyTastePatch({rating:4},{rating:0}).rating,0);assert.equal(personalRating(0),'');assert.equal(ratingLabel(0),'Not rated');assert.match(ratingSlider(0),/name="rating" value="0"/);assert.equal(publishedPayload({review:'A review',meter:3,rating:0}).rating,null);});
