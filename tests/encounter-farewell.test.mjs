import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mountMapEncounters} from '../src/map-encounters.js';

function scene(width,height,reduced){
  let now=1000;
  const saves=[],nodes=[];
  const hand={isConnected:true,parentElement:{dataset:{}},after(button){this.nextElementSibling=button;}};
  const doc={
    defaultView:{performance:{now:()=>now},addEventListener(){},requestAnimationFrame(){},setTimeout(){},clearTimeout(){}},
    head:{append(){}},querySelector:s=>s==='[data-action=map-pan]'?hand:null,querySelectorAll:()=>[],
    createElement(){
      const attributes={},events={};
      const el={ownerDocument:doc,style:{setProperty(){}},dataset:{},classList:{add(){}},append(){},remove(){},
        closest:()=>null,querySelector:()=>null,toggleAttribute(){},getAttribute:k=>attributes[k],
        setAttribute(k,v){attributes[k]=v;},addEventListener(k,f){events[k]=f;},click(){events.click();}};
      nodes.push(el);return el;
    },createElementNS(){return this.createElement();}
  };
  const host=Object.assign(doc.createElement(),{clientWidth:width,clientHeight:height,
    getBoundingClientRect:()=>({width,height,left:0,top:0})});
  const runtime=mountMapEncounters({host,stages:[{id:'stamp',name:'관찰의 숲',x:150,y:100,finish:'사진은 돌려줄게!'}],
    art:{left:'test.webp',frames:6},progress:{stamp:2},reduced:()=>reduced,onSave:(hits,delay)=>saves.push({hits,delay})});
  const find=cls=>nodes.find(n=>n.className===cls);
  function tick(ms){now=1000+ms;runtime.update({hero:{x:120,y:100},project:p=>p,now});}
  tick(0);find('map-encounter-attack').click();
  return {tick,saves,foe:find('map-encounter-foe'),bubble:find('map-encounter-say'),
    css:nodes.find(n=>n.textContent?.includes('@keyframes map-encounter-exit')).textContent,runtime};
}
for(const [w,h] of [[1024,768],[1280,800]])for(const calm of [true,false]){
  test(`last line retains its speaker until the card arrives (${w}x${h}, reduced=${calm})`,()=>{
    const {tick,saves,foe,bubble,css,runtime}=scene(w,h,calm);
    for(const ms of [120,520,760,1800,2749]){
      tick(ms);
      assert.equal(bubble.textContent,'사진은 돌려줄게!');
      assert.equal(foe.hidden,false);assert.equal(bubble.hidden,false);
      assert.equal(foe.dataset.exited,'false',`speaker hidden at ${ms} ms`);
    }
    assert.deepEqual(saves,[{hits:{stamp:3},delay:2750}]);
    assert.match(css,/\[data-pose="exit"\]\[data-exited="true"\].*animation:map-encounter-exit/);
    tick(2750);
    assert.ok(foe.hidden||bubble.hidden);
    if(!calm){assert.equal(foe.dataset.exited,'true');assert.equal(foe.hidden,false);}
    tick(3350);assert.equal(foe.hidden,true);
    runtime.destroy();
  });
}
