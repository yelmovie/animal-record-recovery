import test from 'node:test';import assert from 'node:assert/strict';
import {enableDrag} from '../src/drag.js';
const classes=()=>({add(){},remove(){},toggle(){},contains:()=>false});
function harness(){
 const listeners={},ghosts=[],drops=[],taps=[],zone={dataset:{zone:'yes'},classList:classes(),closest:()=>zone};
 const card=name=>{const c={dataset:{card:name},style:{},classList:classes(),closest:()=>c,removeAttribute(){},getBoundingClientRect:()=>({left:0,top:0,width:90,height:90}),
  cloneNode:()=>{const g=card('ghost');g.remove=()=>ghosts.splice(ghosts.indexOf(g),1);return g;},click(){fire('click',{target:c});}};return c;};
 const fire=(type,e)=>{let stopped=false;const event={button:0,isPrimary:true,pointerType:'touch',type,preventDefault(){},stopPropagation(){stopped=true;},...e};for(const f of listeners[type]||[])f(event);if(type==='click'&&!stopped)taps.push(e.target.dataset.card);};
 const root={classList:classes(),contains:()=>true,addEventListener:(type,f)=>(listeners[type]??=[]).push(f),ownerDocument:{elementFromPoint:x=>x>200?zone:null}};
 globalThis.document={body:{append:g=>ghosts.push(g)}};enableDrag(root,(c,z)=>drops.push(c.card+'>'+z.zone));
 return {fire,ghosts,drops,taps,a:card('a'),b:card('b')};
}
const at=(id,x,y=0,more={})=>({pointerId:id,clientX:x,clientY:y,isPrimary:id===1,...more});
test('a second finger neither takes over nor drops the card in hand, and no picture of it is left behind',()=>{
 const h=harness();h.fire('pointerdown',at(1,0,0,{target:h.a}));h.fire('pointermove',at(1,60));assert.equal(h.ghosts.length,1);
 h.fire('pointerdown',at(2,100,0,{target:h.b}));h.fire('pointermove',at(2,120));h.fire('pointerup',at(2,120));assert.equal(h.ghosts.length,1);
 h.fire('pointermove',at(1,300));h.fire('pointerup',at(1,300));assert.deepEqual(h.drops,['a>yes']);assert.deepEqual(h.ghosts,[]);assert.deepEqual(h.taps,[]);
});
test('a tap that slides up to 14px picks the card first pressed once; a longer slide stays a drag',()=>{
 for(const px of [0,6,10,14]){const h=harness();h.fire('pointerdown',at(1,0,0,{target:h.a}));h.fire('pointermove',at(1,px));h.fire('pointerup',at(1,px));h.fire('click',{target:h.b});assert.deepEqual(h.taps,['a'],px+'px');assert.deepEqual(h.drops,[]);}
 const h=harness();h.fire('pointerdown',at(1,0,0,{target:h.a}));h.fire('pointermove',at(1,40));h.fire('pointerup',at(1,40));assert.deepEqual([h.taps,h.drops,h.ghosts],[[],[],[]]);
 h.fire('pointerdown',at(1,0,0,{target:h.b}));h.fire('pointerup',at(1,0));assert.deepEqual(h.taps,['b']);
});
test('a drag whose end was lost is cleared by the next touch',()=>{
 const h=harness();h.fire('pointerdown',at(1,0,0,{target:h.a}));h.fire('pointermove',at(1,60));
 h.fire('pointerdown',at(3,0,0,{isPrimary:true,target:h.b}));assert.deepEqual(h.ghosts,[]);h.fire('pointermove',at(3,300));h.fire('pointerup',at(3,300));assert.deepEqual(h.drops,['b>yes']);assert.deepEqual(h.ghosts,[]);
});
