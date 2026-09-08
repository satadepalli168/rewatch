export function hasJournalContent(entry={}){return !!(entry.saved||entry.status||entry.review||entry.rating||entry.rewatch_meter||entry.rewatch||entry.storyboard||entry.director_cuts?.length);}
export function inJournal(entry={}){return !entry.journal_removed&&hasJournalContent(entry);}
export function removeJournalPatch(){return {journal_removed:true,saved:false};}
export function journalSavePatch(){return {saved:true,journal_removed:false};}
