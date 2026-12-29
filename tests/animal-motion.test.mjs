import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {SPRITES,FRAMES,CROSS_MS,crossing,spriteName,hopLift} from '../src/animal-motion.js';
import {campaignFixture} from './fixtures/campaign-state.mjs';
import {commissionView} from '../src/campaign-views.js';
import {chooseCommission,missionRows} from '../src/campaign.js';

test('one complete transparent six-cell sheet per animal, matching the 3D frame aspect',()=>{
  for(const [id,{aspect}] of Object.entries(SPRITES)){
    const webp=readFileSync(new URL('../assets/relay/'+spriteName(id)+'.webp',import.meta.url));
    assert.equal(webp.toString('ascii',12,16),'VP8X');
    assert.ok(webp[20]&16,id);
    const width=webp.readUIntLE(24,3)+1,height=webp.readUIntLE(27,3)+1;
    assert.equal(width%FRAMES,0);
    assert.equal(width/FRAMES/height,aspect,id);
  }
});

test('broadcast success keeps audio, exposes replay and uses the right animal sheet',()=>{
  const s=campaignFixture();
  for(let i=0;i<2;i++)for(const r of missionRows(s,3,i))chooseCommission(s,3,i,r.key,r.answer);
  for(const [requestCard,id] of ['rabbit','marine','duck','butterfly'].entries()){
    const html=commissionView(s,{stage:3,requestCard,cast:{animal:id,ran:true,ok:true}});
    assert.ok(html.includes('cast-animal at-end go" data-animal="'+id+'"'),id);
    assert.ok(html.includes('/relay/motion-'+id+'.webp'),id);
    assert.match(html,/class="cast-replay"/);
    assert.match(html,/data-broadcast-clips/);
    assert.doesNotMatch(html,/data-action="cast-go"/);
  }
});

test('all tracks stay in bounds, reach the opposite edge and finish on a resting pose',()=>{
  for(const id of Object.keys(SPRITES))for(const spans of [1.5,4,7.2,12]){
    const {duration,travel,cells,pose}=crossing(id,spans);
    assert.equal(travel[0].left,'4%');assert.equal(travel.at(-1).left,'96%');
    assert.equal(travel.at(-1).transform,'translateX(-100%)');
    assert.equal(cells[0].transform,cells.at(-1).transform);
    assert.equal(new Set(cells.map(f=>f.transform)).size,FRAMES);
    if(id==='crab'||id==='frog')assert.equal(duration,CROSS_MS);
    for(let i=1;i<travel.length;i++){
      assert.ok(travel[i].offset>travel[i-1].offset);
      assert.ok(parseFloat(travel[i].left)>=parseFloat(travel[i-1].left));
      assert.equal(travel[i].offset,pose[i].offset);
    }
  }
});
test('rabbit pauses on contact, pushes off and lands before gathering; butterfly reverses the stroke',()=>{
  const {travel,pose,shadow}=crossing('rabbit',5);
  assert.equal(travel[0].left,travel[1].left);
  assert.equal(travel[9].left,travel[10].left);
  assert.match(pose[5].transform,/translateY\(-45%\)/);
  assert.ok(shadow[5].opacity<shadow[0].opacity);
  assert.equal(hopLift(.05,1),0);assert.equal(hopLift(.25,1),1);assert.equal(hopLift(.48,1),0);
  const cells=crossing('butterfly',5).cells.map(f=>f.transform);
  assert.deepEqual(cells,[...cells].reverse());
});

test('in the relay the feet stay planted while loading and the full stride matches the physics',async()=>{
  const {hopOffset}=await import('../src/animal-motion.js');
  for(const speed of [-4.4,4.4]){
    const visible=t=>speed*t+hopOffset(t,speed);
    assert.ok(Math.abs(visible(0)-visible(.06))<1e-10);
    assert.ok(Math.abs(visible(.45)-visible(.5))<1e-10);
    assert.equal(visible(.5),speed*.5);
  }
});
