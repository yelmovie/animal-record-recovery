import test from 'node:test';import assert from 'node:assert/strict';
import {enableDrag,hands,refusePan} from '../src/drag.js';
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
test('of the fingers on one surface the one that goes farthest works, so a palm that slid first gives way',()=>{
 const on=(id,x,primary=false)=>({pointerId:id,clientX:x,clientY:0,pointerType:'touch',isPrimary:primary}),h=hands();
 h.down(on(1,0,true),{name:'palm'});h.move(on(1,40));h.down(on(2,100),{name:'finger'});assert.equal(h.lead().name,'palm');
 h.move(on(2,130));assert.equal(h.lead().name,'palm');h.move(on(2,160));assert.equal(h.lead().name,'finger');
 h.move(on(2,105));assert.equal(h.lead().name,'finger','coming back to the start does not hand the pen over');
 const done=h.up(on(2,105));assert.equal(done.lead.name,'finger');assert.deepEqual(done.dropped.map(d=>d.name),['palm']);assert.equal(h.move(on(1,90)),undefined);
 // A palm that lands later never takes over, and lifting it drops only itself. A resting palm does not swallow a dot.
 h.down(on(3,0,true),{name:'finger'});h.move(on(3,80));h.down(on(4,300),{name:'palm'});h.move(on(4,340));assert.equal(h.lead().name,'finger');
 assert.equal(h.up(on(4,340)).lead,null);assert.equal(h.up(on(3,90)).lead.name,'finger');
 h.down(on(5,0,true),{name:'palm'});h.move(on(5,6));h.down(on(6,50),{name:'dot'});assert.equal(h.up(on(6,50)).lead.name,'dot');
 // An end that was lost must not hold the pen for ever.
 h.down(on(7,0,true),{name:'lost'});h.move(on(7,500));h.down(on(8,0,true),{name:'next'});assert.equal(h.lead().name,'next');
});
test('a slide is kept from panning the page only where nothing under the finger can scroll',()=>{
 const on={};refusePan({addEventListener:(type,f,o)=>{on[type]=f;if(type==='touchmove')assert.equal(o.passive,false);}});
 globalThis.innerHeight=800;globalThis.document={scrollingElement:{scrollHeight:800}};globalThis.getComputedStyle=el=>({overflowX:'visible',overflowY:el.scrolls||'visible'});
 const box=(scrolls,scrollHeight,parentElement=null)=>({scrolls,scrollHeight,clientHeight:100,scrollWidth:100,clientWidth:100,parentElement});
 const stopped=(el,{touches=1,field=false,screen=true}={})=>{let n=0;el.closest=q=>q.includes('mission-page')?screen:field;on.touchmove({cancelable:true,touches:{length:touches},target:el,preventDefault:()=>n++});return n===1;};
 assert.equal(stopped(box('visible',900)),true);assert.equal(stopped(box('auto',100)),true,'an auto box with nothing to scroll');
 assert.equal(stopped(box('visible',100,box('auto',300))),false,'inside a box that scrolls');
 // Two fingers that land together may zoom; one that joins a sliding palm may not.
 assert.equal(stopped(box('visible',100)),true);assert.equal(stopped(box('visible',100),{touches:2}),true);on.touchstart({touches:{length:1}});assert.equal(stopped(box('visible',100),{touches:2}),false);
 assert.equal(stopped(box('visible',100),{field:true}),false);assert.equal(stopped(box('visible',100),{screen:false}),false);
 globalThis.visualViewport={scale:2};assert.equal(stopped(box('visible',100)),false,'zoomed in');delete globalThis.visualViewport;
 globalThis.document.scrollingElement.scrollHeight=1200;assert.equal(stopped(box('visible',100)),false,'the page itself scrolls');
});
