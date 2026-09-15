import test from 'node:test';import assert from 'node:assert/strict';
import {youtubeId,normalizeVideo,titleVideoList,videoMarkup} from '../src/title-videos.js';
test('YouTube parser accepts video formats and rejects spoofed hosts',()=>{for(const u of ['https://youtu.be/dQw4w9WgXcQ','https://www.youtube.com/watch?v=dQw4w9WgXcQ','https://youtube.com/shorts/dQw4w9WgXcQ'])assert.equal(youtubeId(u),'dQw4w9WgXcQ');for(const u of ['https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ','javascript:alert(1)','https://youtube.com/playlist?list=x','http://youtu.be/dQw4w9WgXcQ'])assert.equal(youtubeId(u),null);});
test('video settings validate and preserve explicit choices',()=>{const input={title:'Interview',url:'https://youtu.be/dQw4w9WgXcQ',type:'Interview',start:42,mode:'link',hidden:true};assert.deepEqual(normalizeVideo(input),{title:'Interview',key:'dQw4w9WgXcQ',type:'Interview',start:42,mode:'link',hidden:true});assert.throws(()=>normalizeVideo({...input,start:-1}));assert.throws(()=>normalizeVideo({...input,url:'https://example.com'}));});
test('visible videos are deduplicated and embedded lazily',()=>{const movie={trailer_url:'https://youtu.be/dQw4w9WgXcQ',videos:[{title:'Duplicate',key:'dQw4w9WgXcQ'},{title:'Hidden',key:'abcdefghijk',hidden:true}]};assert.equal(titleVideoList(movie).length,1);const html=videoMarkup(movie,x=>x);assert(html.includes('<iframe loading="lazy"'));assert(html.includes('<h3>Trailer</h3>'));});
import {recommendationPreview} from '../src/title-videos.js';
test('recommendation preview uses playable trailer clips, not interviews or hidden links',()=>{const esc=x=>x;assert.equal(recommendationPreview({videos:[{title:'Interview',type:'Interview',key:'dQw4w9WgXcQ'}]},esc),'');assert.equal(recommendationPreview({videos:[{title:'Trailer',type:'Trailer',mode:'link',key:'dQw4w9WgXcQ'}]},esc),'');const markup=recommendationPreview({title:'Movie',videos:[{title:'Teaser',type:'Teaser',key:'dQw4w9WgXcQ',start:15}]},esc);assert(markup.includes('data-preview-seconds="30"'));assert(markup.includes('data-video-start="15"'));assert(markup.includes('Watch full video on YouTube'));assert(!markup.includes('<iframe'));});

test('saved timeline wins over duplicate main trailer and timestamp URLs work',()=>{const movie={trailer_url:'https://youtu.be/dQw4w9WgXcQ',videos:[{title:'Trailer',type:'Trailer',key:'dQw4w9WgXcQ',start:42}]};assert.equal(titleVideoList(movie)[0].start,42);assert.equal(normalizeVideo({title:'Clip',url:'https://youtu.be/dQw4w9WgXcQ?t=1m30s'}).start,90);});

test('music video URLs and bounded timelines are accepted without spoofed hosts',()=>{
 const v=normalizeVideo({title:'Song',type:'Song',url:'https://music.youtube.com/watch?v=dQw4w9WgXcQ',start:10,end:25});
 assert.equal(v.key,'dQw4w9WgXcQ');assert.equal(v.end,25);
 for(const end of [10,9,NaN,86401])assert.throws(()=>normalizeVideo({...v,end}));
 assert.equal(youtubeId('https://music.youtube.com.evil.com/watch?v=dQw4w9WgXcQ'),null);
});
