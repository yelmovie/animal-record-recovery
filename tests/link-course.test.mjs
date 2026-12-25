import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LINKS} from '../src/expedition.js';
import {START,FINISH,partOptions,partPower,createRunner,stepRunner,tryCourse,crossedLinks,linkDone,stuckReason} from '../src/link-course.js';

const FRAME=1/60;
// Holds "forward" the way a child would; returns the runner after the given seconds.
function push(animal,part,seconds=30){const r=createRunner();for(let i=0;i<seconds*60&&!r.ended;i++)stepRunner(r,FRAME,{x:1,z:0},partPower(animal,part));return r;}
test('the three part cards are the existing body cards, and only the right one has full power',()=>{
 for(const animal of ['frog','crab']){
  assert.deepEqual(partOptions(animal).map(o=>o.value),LINKS[animal].body.map(([v])=>v));
  for(const o of partOptions(animal))assert.equal(partPower(animal,o.value)===1,o.value===LINKS[animal].answer[1]);
  assert.equal(partPower(animal,''),0);
 }
});
test('the right part crosses the path; a wrong part never gets across, however long it pushes',()=>{
 for(const animal of ['frog','crab'])for(const o of partOptions(animal)){
  const r=push(animal,o.value,o.value===LINKS[animal].answer[1]?20:120),right=o.value===LINKS[animal].answer[1];
  assert.equal(r.ended,right,`${animal} with ${o.value}`);if(right)assert.ok(r.x>=FINISH);else assert.ok(r.x<START+1,'pushed back to the start');
  assert.equal(tryCourse(animal,o.value).crossed,right);
 }
 const none=push('frog','',10);assert.ok(!none.ended&&none.x<=START+1e-9,'nothing held, nothing moves');
});
test('crossing fills all three record slots; the stuck sentence points at the clip, never the answer',()=>{
 for(const animal of ['frog','crab']){
  assert.ok(linkDone(animal,crossedLinks(animal)));assert.ok(!linkDone(animal,{body:LINKS[animal].answer[1]}));
  for(const o of partOptions(animal).filter(o=>o.value!==LINKS[animal].answer[1])){const text=stuckReason(animal,o.value);assert.match(text,/영상에서/);assert.ok(!text.includes(LINKS[animal].body.find(([v])=>v===LINKS[animal].answer[1])[1]),'the right part is not named');}
 }
 const done=createRunner(true);assert.ok(done.ended&&done.x>=FINISH);
});

test('the pond channel judges the swim shoe: how far depends on the part and spot; only the pushing part at the toe crosses (item 4)',async()=>{
 const {swimTrial,STRUCTURES,PRODUCTS}=await import('../src/expedition.js');
 const shares=new Set();
 for(const [structure] of STRUCTURES)for(const [spot] of PRODUCTS.swim.spots){
  const r=swimTrial({feature:'web',structure,spot});shares.add(r.share.toFixed(2));
  assert.equal(r.crossed,structure==='wide'&&spot==='toe',`${structure} at ${spot}`);
  if(!r.crossed){assert.ok(r.share<1&&r.share>0,'a part that does not fit still swims a little');assert.ok(r.why.length>0&&r.why.length<=80);assert.doesNotMatch(r.why,/넓고 납작|발끝에 붙여/);}
 }
 assert.ok(shares.size>=5,'different parts and spots get visibly different distances');
});

test('every body-part card has its picture file, and each animal card points at the right foot (2026-12-25)',async()=>{
 const {PART_ART,partArt}=await import('../src/link-course.js');const {existsSync}=await import('node:fs');const {fileURLToPath}=await import('node:url');
 for(const name of PART_ART)assert.ok(existsSync(fileURLToPath(new URL(`../assets/adventure/parts/part-${name}.webp`,import.meta.url))),name);
 assert.match(partArt('duck','web'),/part-web-duck\.webp$/);assert.match(partArt('frog','web'),/part-web-frog\.webp$/);assert.equal(partArt('frog','nothing'),'');
});
