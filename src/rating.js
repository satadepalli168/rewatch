export const ratingScale=[
 [0.25,'Unwatchable','Utter failure with no redeeming qualities'],
 [0.50,'Horrendous','Aggressively bad on every level'],
 [0.75,'Abysmal','Offensive to filmmaking standards'],
 [1.00,'Terrible','Complete waste of time and energy'],
 [1.25,'Awful','Heavily flawed and difficult to sit through'],
 [1.50,'Very Bad','High dissatisfaction and irritation'],
 [1.75,'Bad','Mostly functional but poorly executed'],
 [2.00,'Disappointing','Boring and mildly frustrating'],
 [2.25,'Slightly Below Average','Missed potential'],
 [2.50,'Average','Completely mediocre and neutral'],
 [2.75,'Slightly Above Average','Watchable but forgettable'],
 [3.00,'Decent','Generally pleased but highly conventional'],
 [3.25,'Above Average','Pleasant surprise with good moments'],
 [3.50,'Good','Thoroughly entertaining and satisfied'],
 [3.75,'Very Good','Impressive with minor flaws'],
 [4.00,'Great','Highly satisfying and well-crafted'],
 [4.25,'Exceptional','Outstanding quality and execution'],
 [4.50,'Excellent','Highly recommended and memorable'],
 [4.75,'Elite','Nearly flawless masterpiece'],
 [5.00,'Masterpiece','Perfect cinematic experience'],
];
export const ratingGroups=[['Peak Excellence',4,5],['Solid & Enjoyable',3,3.75],['Middle Ground',2,2.75],['Poor Quality',1,1.75],['Unwatchable',0.25,0.75]];
export const ratingLabels=ratingScale.map(r=>r[1]);
export function validRating(value){return value===null||(typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=5&&Number.isInteger(value*4));}
export function ratingLabel(value){return value===0?'Not rated':validRating(value)&&value!==null?ratingScale[value*4-1][1]:'Not rated';}
export function ratingDescription(value){return value===0?'You chose not to rate this title.':validRating(value)&&value!==null?ratingScale[value*4-1][2]:'';}
const display=value=>value===0?'0 · Not rated':validRating(value)&&value!==null?`${value.toFixed(2)} / 5 · ${ratingLabel(value)}`:'Not rated';
export function ratingSlider(value=null){return `<div class="rating-slider"><div class="rating-slider-heading"><span>Rating</span><output>${display(value)}</output></div><input type="range" min="0" max="5" step="0.25" value="${validRating(value)&&value!==null?value:0}" aria-label="Film rating" aria-valuetext="${value?`${value.toFixed(2)} out of 5, ${ratingLabel(value)}`:'Not rated'}"><input type="hidden" name="rating" value="${validRating(value)&&value!==null?value:''}"><p class="rating-description" aria-live="polite">${ratingDescription(value)}</p><div class="rating-slider-scale"><span>Not rated<small>0</small></span><span>Average<small>2.50</small></span><span>Masterpiece<small>5.00</small></span></div><button type="button" class="not-rated quiet">0 — Not rated</button><button type="button" class="clear-rating quiet">Clear rating</button><details class="rating-guide"><summary>See the full rating scale</summary>${ratingGroups.map(([group,min,max])=>`<section><h4>${group} (${min.toFixed(2)}–${max.toFixed(2)})</h4><dl>${ratingScale.filter(([n])=>n>=min&&n<=max).reverse().map(([n,label,description])=>`<div><dt>${n.toFixed(2)} · ${label}</dt><dd>${description}</dd></div>`).join('')}</dl></section>`).join('')}</details></div>`;}
export function bindRatingSlider(root,onChange=()=>{},onCommit=()=>{}){const slider=root.querySelector('.rating-slider');if(!slider)return;const range=slider.querySelector('[type=range]'),value=slider.querySelector('[name=rating]'),output=slider.querySelector('output'),description=slider.querySelector('.rating-description');range.oninput=()=>{value.value=range.value;const score=Number(range.value);output.textContent=display(score);description.textContent=ratingDescription(score);range.setAttribute('aria-valuetext',`${score.toFixed(2)} out of 5, ${ratingLabel(score)}`);onChange(score);};range.onchange=()=>onCommit(Number(value.value));range.onclick=()=>{range.oninput();onCommit(Number(value.value));};slider.querySelector('.not-rated').onclick=()=>{range.value='0';range.oninput();onCommit(0);};slider.querySelector('.clear-rating').onclick=()=>{value.value='';range.value='0';output.textContent='Not rated';description.textContent='';range.setAttribute('aria-valuetext','Not rated');onChange(null);onCommit(null);};}
export function personalRating(value){return typeof value==='number'&&value>0&&validRating(value)?`<span class="personal-rating"><span aria-hidden="true">★</span> You rated <strong>${value.toFixed(2)} / 5</strong><span class="personal-rating-label">· ${ratingLabel(value)}</span></span>`:'';}

export function parseRating(value){return value==null||value===''?null:Number(value);}
