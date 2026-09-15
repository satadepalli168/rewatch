/** CTA that reopens Your Take so members can write or edit a review from More about the film. */
export function fullDetailReviewAction(entry={}){
 return `<button type="button" id="full-write-review">${String(entry.review||'').trim()?'Edit Your Take':'Your Take · write a review'}</button>`;
}
