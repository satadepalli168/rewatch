import {test} from 'node:test';
import assert from 'node:assert/strict';
import {takeSavingMarkup,showTakeSaving} from '../src/take-saving.js';

test('take saving markup includes popcorn stage and status copy',()=>{
 const html=takeSavingMarkup();
 assert.match(html,/popcorn-stage/);
 assert.match(html,/popcorn-kernel/);
 assert.match(html,/Saving your take/);
 assert.equal((html.match(/popcorn-kernel/g)||[]).length,12);
});

test('showTakeSaving opens a top-layer dialog, paints, then cleans up after the minimum time',async()=>{
 const previous=globalThis.document;
 const previousRaf=globalThis.requestAnimationFrame;
 const nodes=[];
 const body={append(node){nodes.push(node);}};
 globalThis.requestAnimationFrame=fn=>setTimeout(fn,0);
 globalThis.document={
  body,
  createElement(tag){
   const node={
    tagName:tag.toUpperCase(),
    className:'',
    open:false,
    innerHTML:'',
    listeners:{},
    setAttribute(){},
    addEventListener(type,fn){this.listeners[type]=fn;},
    removeEventListener(type){delete this.listeners[type];},
    showModal(){this.open=true;},
    close(){this.open=false;},
    remove(){const i=nodes.indexOf(this);if(i>=0)nodes.splice(i,1);},
   };
   return node;
  },
 };
 try{
  const finishPromise=showTakeSaving({minMs:40});
  assert.equal(nodes.length,1);
  assert.equal(nodes[0].className,'take-saving');
  assert.equal(nodes[0].open,true);
  assert.match(nodes[0].innerHTML,/popcorn-kernel/);
  const finish=await finishPromise;
  await finish();
  assert.equal(nodes.length,0);
 }finally{
  globalThis.document=previous;
  globalThis.requestAnimationFrame=previousRaf;
 }
});
