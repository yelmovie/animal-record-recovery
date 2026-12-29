// Six equal cells, facing right (front view for the crab). The crop origin follows
// the feet on land, the waterline on the duck and the thorax on the butterfly.
export const FRAMES=6,FOOT=.028;
export const SPRITES={
  rabbit:   {aspect:300/210,h:1.96,period:680},
  marine:   {aspect:288/148,h:1.32,period:520},
  duck:     {aspect:288/184,h:1.83,period:660,sink:.27},
  butterfly:{aspect:200/264,h:1.94,period:440},
  frog:     {aspect:324/144,h:1.48,period:620,sink:.22},
  crab:     {aspect:288/148,h:1.33,period:460}
};
export const spriteName=id=>Object.hasOwn(SPRITES,id)?'motion-'+id:'';
export const MOTION_ART=Object.keys(SPRITES).map(spriteName);

// Time within one cycle, then cell. A wingbeat has a return stroke. The
// rabbit gathers its hind feet before sitting back down on the ground.
const strokes={
  rabbit:[[0,0],[.08,1],[.22,2],[.36,3],[.70,4],[.81,5],[.94,0]],
  butterfly:[0,1,2,3,4,5,4,3,2,1].map((cell,i)=>[i/10,cell]),
  frog:[[0,0],[.16,1],[.29,2],[.41,3],[.67,4],[.84,5]]
};
const regular=Array.from({length:FRAMES},(_,i)=>[i/FRAMES,i]);
const stroke=id=>strokes[id]||regular;
const hopPhase=t=>t*2%1;
export function spriteFrame(id,{kind,ground=true,vy=0,moving=false,acting=false},t){
  if(kind==='jump'&&!ground)return vy>2?2:vy<-2?4:3;
  if(kind==='fly'?ground:!moving)return 0;
  const phase=kind==='jump'?hopPhase(t):t*(acting?1320:1000)/(SPRITES[id]?.period||600)%1;
  const frames=stroke(id);
  for(let i=frames.length-1;i>=0;i--)if(phase>=frames[i][0])return frames[i][1];
  return 0;
}
export function hopLift(t,height){
  const p=(hopPhase(t)-.22)/.56;
  return height*Math.max(0,4*p*(1-p));
}

export function motionStrip(id,label){
  const src=new URL('../assets/relay/'+spriteName(id)+'.webp',import.meta.url).href;
  return '<span class="motion-frames"><img src="'+src+'" alt="'+label+'" draggable="false"></span>';
}
export const CROSS_MS=1600;

// A phase gives time, distance in one stride, elevation as a fraction of
// sprite height and pitch in degrees. Travel pauses while feet are planted.
const paths={
  rabbit:[[0,0,0],[.17,0,0],[.22,.12,0],[.32,.26,.2],[.42,.41,.39],[.5,.54,.45],
          [.58,.67,.39],[.67,.8,.2],[.76,.92,0],[.84,1,0],[1,1,0]],
  duck:[[0,0,0],[.23,.18,.018,-1],[.52,.55,0],[.72,.7,.015,1],[1,1,0]],
  marine:[[0,0,0],[.25,.24,.045,-2],[.5,.5,0],[.75,.74,-.045,2],[1,1,0]],
  butterfly:[[0,0,0],[.25,.17,-.023,3],[.55,.58,.016,-4],[.8,.9,.042,-3],[1,1,0]],
  frog:[[0,0,0],[.15,.03,0],[.43,.65,.08,-3],[.7,.94,.04],[1,1,0]],
  crab:[[0,0,0],[.25,.28,.025,1],[.5,.5,0],[.75,.78,.025,-1],[1,1,0]]
};
// Offset only the displayed rabbit between takeoffs. The collision position,
// gap widths and the distance travelled over a full cycle remain unchanged.
export function hopOffset(t,speed){
  const phase=hopPhase(t),keys=paths.rabbit;
  for(let i=1;i<keys.length;i++){
    const [end,to]=keys[i];
    if(phase>end)continue;
    const [start,from]=keys[i-1];
    const distance=from+(to-from)*(phase-start)/(end-start);
    return (distance-phase)*speed*.5;
  }
  return 0;
}

export function crossing(id,spans){
  const link=id==='crab'||id==='frog';
  const count=link?(id==='frog'?3:4):Math.max(3,Math.min(7,Math.round(spans/(id==='rabbit'?1.42:1.22))));
  const duration=link?CROSS_MS:SPRITES[id].period*count;
  const travel=[],pose=[],shadow=[];
  for(let i=0;i<count;i++)for(const [t,x,lift,angle=0] of paths[id]){
    if(i&&t===0)continue;
    const offset=(i+t)/count,progress=(i+x)/count;
    const wave=Math.sin(2*Math.PI*offset);
    const y=lift+wave*(id==='butterfly'?0.069:id==='marine'?0.16:0);
    // Left edge moves from 4% to 96% minus one whole sprite, even on rotation.
    travel.push({offset,left:(4+92*progress)+'%',transform:'translateX('+(-100*progress)+'%)'});
    pose.push({offset,transform:'translateY('+(-100*y)+'%) rotate('+angle+'deg)'});
    if(id==='rabbit')shadow.push({offset,opacity:1-lift*1.55,transform:'scaleX('+(1-lift)+')'});
  }
  const cells=[...stroke(id),[1,0]].map(([offset,cell])=>({
    offset,transform:'translateX('+(-100*cell/FRAMES)+'%)',easing:'steps(1,end)'
  }));
  return {duration,count,travel,pose,shadow,cells};
}

// Play only on the successful attempt, once the sheet is loaded. Replaying
// never goes through the answer, scoring, audio or navigation handlers.
export function mountCrossing(actor){
  const id=actor.dataset.animal,strip=actor.querySelector('.motion-frames'),img=strip.querySelector('img');
  const replay=actor.parentElement.querySelector('.cast-replay');
  if(!actor.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  function play(){
    if(!actor.isConnected||!actor.offsetWidth||!img.naturalWidth)return;
    if(replay)replay.hidden=true;
    const spans=actor.parentElement.clientWidth*.92/actor.offsetWidth-1;
    const {duration,count,travel,pose,shadow,cells}=crossing(id,spans);
    const trip=actor.animate(travel,duration);
    strip.animate(pose,duration);
    img.animate(cells,{duration:duration/count,iterations:count});
    if(shadow.length)actor.querySelector('.paw-shadow').animate(shadow,duration);
    if(replay)trip.onfinish=()=>{replay.hidden=false;};
  }
  replay?.addEventListener('click',play);
  if(actor.classList.contains('go')){
    if(img.complete)play();
    else img.addEventListener('load',play,{once:true});
  }else if(replay)replay.hidden=false;
}
