export const watchPlaces=['Theatre','OTT','Television','Re-release'];
export const storyTemplates=[
 {id:'plain',name:'Custom / plain',description:'Write freely, or add your own scene headings.',sections:['My notes']},
 {id:'three-act',name:'Three-act structure',description:'A study template inspired by Syd Field’s setup, confrontation and resolution.',source:'https://sydfield.com/guest-blog/utilizing-syd-fields-screenwriting-paradigm-to-understand-script-timeline-structureby-natalia-lazarus/',sections:['Establish the world','The first major turn','Conflict and obstacles','The midpoint shift','The final major turn','Climax and aftermath']},
 {id:'fifteen-beat',name:'15-beat screenplay study',description:'Original study prompts inspired by Blake Snyder’s Save the Cat. Adapt these to the film rather than forcing a fit.',source:'https://savethecat.com/beat-sheets',sections:['Our first glimpse','The central question','Life before change','An event disrupts life','Resistance and uncertainty','A choice opens a new world','A relationship adds perspective','Explore the story’s promise','A victory or defeat changes the stakes','Pressure closes in','The deepest setback','Reflection in the aftermath','A fresh understanding','Put the change into action','Our last glimpse']},
];
export function normalizeStoryboard(input={}){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Invalid storyboard.');
 const text=(v,max)=>{if(v!=null&&typeof v!=='string')throw new Error('Notes must be text.');if((v||'').length>max)throw new Error(`Keep each note under ${max.toLocaleString()} characters.`);return v||'';};
 const template=input.template||'plain';if(!storyTemplates.some(t=>t.id===template))throw new Error('Choose a storyboard template.');
 const firstWatch=input.firstWatch||'';if(firstWatch&&!watchPlaces.includes(firstWatch))throw new Error('Choose where you first watched it.');
 const boards={};for(const t of storyTemplates){const rows=input.boards?.[t.id];if(rows===undefined)continue;if(!Array.isArray(rows)||rows.length>30)throw new Error('Use up to 30 sections per template.');boards[t.id]=rows.map(r=>({heading:text(r.heading,160),note:text(r.note,10000)}));}
 const result={template,firstWatch,venue:text(input.venue,200),memory:text(input.memory,10000),notes:text(input.notes,10000),boards};
 if(new TextEncoder().encode(JSON.stringify(result)).length>450000)throw new Error('This storyboard is full. Shorten a few notes before saving.');return result;
}
export function sectionsFor(board,template){return board.boards?.[template]??storyTemplates.find(t=>t.id===template).sections.map(heading=>({heading,note:''}));}
