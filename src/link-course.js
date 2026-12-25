// Stage 3 「개구리의 생활」·「게의 생활」 (2026-12-25, item 3): no gates. The learner holds one body part, and only that
// part moves the animal: the frog's path is a water channel, the crab's a sand flat, and both push back a little, so a
// part the animal does not use for moving never gets across. Crossing fills 사는 곳 (the path) · 몸 (the part held) ·
// 움직이는 방법 (how it crossed). One rule for the 3D path and the picture screen. No three.js here.
// Sizes and speeds are diagram values for small hands, not measured animal performance.
import {LINKS} from './expedition.js';
import {withParticle} from './korean.js';

export const KEYS=['environment','body','life'],KEY_NAMES=['사는 곳','몸의 특징','움직이는 방법'];
export const HALF=3.6,RADIUS=.45,START=-2.5,FINISH=30;
const SPEED=3.4,WRONG=.12,PUSH=.55;
export const COURSE={frog:{place:'연못 물길',push:'물에',verb:'헤엄쳐 보기'},crab:{place:'갯벌 모래길',push:'모래에',verb:'옆으로 걸어 보기'}};
// 2026-12-25 (items 3, 6): body-part cards lead with a picture of the part; the words stay under it.
export const PART_ART=['fin','leg','wing','web-duck','web-frog','claw','legs'];
export const partArt=(animal,part)=>{const name=part==='web'?(['duck','marine'].includes(animal)?'web-duck':'web-frog'):PART_ART.includes(part)?part:'';return name?new URL(`../assets/adventure/parts/part-${name}.webp`,import.meta.url).href:'';};
export const bodyPartCard=(animal,part,label)=>{const src=partArt(animal,part);return (src?`<img class="part-pic" src="${src}" alt="" width="96" height="96" loading="lazy">`:'')+label;};
export const partOptions=animal=>(LINKS[animal]?.body||[]).map(([value,label])=>({value,label}));
// 1 for the part the animal moves with, a weak push for any other part, nothing before a part is held.
export const partPower=(animal,part)=>!part?0:part===LINKS[animal]?.answer[1]?1:WRONG;
export const crossedLinks=animal=>({environment:LINKS[animal].answer[0],body:LINKS[animal].answer[1],life:LINKS[animal].answer[2]});
export const linkDone=(animal,links={})=>KEYS.every((k,i)=>links[k]===LINKS[animal]?.answer[i]);
export function createRunner(done=false){const x=done?FINISH:START;return {x,z:0,vx:0,vz:0,face:1,moving:false,ended:done};}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),approach=(v,t,a)=>v+clamp(t-v,-a,a);
// One frame. input: {x,z} in -1..1 (x to the right, z toward the viewer). power: partPower of the part held.
// The water or sand pushes back by what the part cannot push (PUSH*(1-power)), so a wrong part ends up standing still.
export function stepRunner(r,frame,input,power){
 const out={end:false};if(r.ended)return out;
 const dt=Math.min(.05,Math.max(0,frame))/5,len=Math.hypot(input.x,input.z),ix=len>1?input.x/len:input.x,iz=len>1?input.z/len:input.z;
 for(let i=0;i<5&&!r.ended;i++){
  r.vx=approach(r.vx,ix*SPEED*power-PUSH*(1-power),40*dt);r.vz=approach(r.vz,iz*SPEED*Math.max(power,.25),40*dt);
  r.x=clamp(r.x+r.vx*dt,START,FINISH+.5);r.z=clamp(r.z+r.vz*dt,-HALF+RADIUS,HALF-RADIUS);
  if(r.x>=FINISH){r.ended=true;out.end=true;}
 }
 if(ix)r.face=ix>0?1:-1;r.moving=Math.abs(r.vx)>.4||Math.abs(r.vz)>.4;
 return out;
}
// The picture screen's try: hold "forward" for a few seconds with the same rule. share: 0..1 of the path covered.
export function tryCourse(animal,part,seconds=14){const r=createRunner();for(let i=0;i<seconds*60&&!r.ended;i++)stepRunner(r,1/60,{x:1,z:0},partPower(animal,part));return {crossed:r.ended,share:Math.max(0,Math.min(1,(r.x-START)/(FINISH-START)))};}
// Why a part did not carry the animal: where to look again, never the answer.
export function stuckReason(animal,part){const c=COURSE[animal],label=LINKS[animal]?.body.find(([v])=>v===part)?.[1];if(!c||!label)return '몸 부분을 하나 골라 들어 봐.';
 return `${withParticle(label,'으로/로')}는 ${c.push} 밀려 앞으로 가지 않아. 영상에서 ${animal==='frog'?'개구리가 무엇으로 물을 밀었는지':'게가 무엇으로 땅을 밀었는지'} 떠올려 봐.`;}
// Painted art shipped in assets/relay (generated 2026-11-17). The path is complete without any of it.
export const RUN_ART=['backdrop-coast','backdrop-forest','backdrop-pond','prop-arch','prop-boulder','prop-bush','prop-kelp','prop-oak','prop-pine','prop-searock','tile-grass','tile-hedge','tile-mud','tile-sand','sprite-butterfly','sprite-crab','sprite-duck','sprite-frog','sprite-marine','sprite-rabbit'];
