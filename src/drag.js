// Prefer an explicit label; on the product itself snap to the nearest physical attachment point.
export function nearestAttachment(point,spots){return spots.reduce((best,spot)=>{const d=(spot.x-point.x)**2+(spot.y-point.y)**2;return !best||d<best.distance?{...spot,distance:d}:best;},null);}
function dropTarget(root,card,x,y){
 const hit=root.ownerDocument.elementFromPoint(x,y),exact=hit?.closest('[data-drop-action]');
 if(exact&&root.contains(exact))return exact;
 if(!card.classList.contains('part-card'))return null;
 const assembly=root.querySelector('.assembly'),box=assembly?.getBoundingClientRect();
 if(!box||x<box.left-20||x>box.right+20||y<box.top-20||y>box.bottom+20)return null;
 const points=[...assembly.querySelectorAll('.part-spot[data-anchor-x]')].map(el=>({el,x:box.left+Number(el.dataset.anchorX)/320*box.width,y:box.top+Number(el.dataset.anchorY)/260*box.height}));
 return nearestAttachment({x,y},points)?.el||null;
}
// Finger/mouse drag, with tap → place as an equally valid fallback.
// A child's tap slides a little: up to SLIDE px it is a tap on the card first pressed. Tablets send no click of their
// own past about 8px, so the card is clicked here and the browser's own click is dropped.
const SLIDE=14;
export function enableDrag(root,onDrop){
  if(typeof root?.addEventListener!=='function')return;
  let d=null,suppress=false,timer;
  const swallowClick=()=>{suppress=true;clearTimeout(timer);timer=setTimeout(()=>{suppress=false;},350);};
  // A second finger or a palm neither takes over the card in hand nor drops it. A new first touch means the old one was lost.
  root.addEventListener('pointerdown',e=>{
    suppress=false;if(d&&(e.isPrimary===false||d.ghost&&e.pointerType!==d.type))return;
    if(d)end({type:'pointercancel',pointerId:d.id});
    const card=e.target.closest?.('[data-drag]');if(card&&e.button<=0)d={card,x:e.clientX,y:e.clientY,id:e.pointerId,type:e.pointerType,ghost:null,zone:null};
  });
  root.addEventListener('pointermove',e=>{
    if(!d||e.pointerId!==d.id)return;
    if(!d.ghost){
      if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<=SLIDE)return;
      const r=d.card.getBoundingClientRect();d.ghost=d.card.cloneNode(true);d.ghost.classList.add('drag-ghost');d.ghost.removeAttribute('data-action');
      Object.assign(d.ghost.style,{width:r.width+'px',height:r.height+'px',left:r.left+'px',top:r.top+'px'});document.body.append(d.ghost);d.card.classList.add('dragging');
      root.classList.toggle('part-dragging',d.card.classList.contains('part-card'));root.classList.add('card-dragging');root.setPointerCapture?.(e.pointerId);
    }
    e.preventDefault();d.ghost.style.transform=`translate(${e.clientX-d.x}px,${e.clientY-d.y}px) rotate(-3deg)`;
    const zone=dropTarget(root,d.card,e.clientX,e.clientY);
    if(zone!==d.zone){d.zone?.classList.remove('drop-hover');zone?.classList.add('drop-hover');d.zone=zone;}
  });
  const end=e=>{
    if(!d||e.pointerId!==d.id)return;const {card,ghost,zone}=d;d=null;
    if(!ghost){if(e.type==='pointerup'){card.click();swallowClick();}return;}
    ghost.remove();card.classList.remove('dragging');zone?.classList.remove('drop-hover');root.classList.remove('part-dragging','card-dragging');if(root.hasPointerCapture?.(e.pointerId))root.releasePointerCapture(e.pointerId);
    // The click that follows a drag must not also count as a tap.
    swallowClick();
    if(zone&&e.type!=='pointercancel')onDrop(card.dataset,zone.dataset);
  };
  root.addEventListener('pointerup',end);root.addEventListener('pointercancel',end);
  root.addEventListener('click',e=>{if(suppress){e.stopPropagation();e.preventDefault();}},true);
}
// The fingers on one drawing paper or lens. The one that has gone farthest is at work, so a palm that rests or slides a
// little does not hold the pen; while none has really moved, the newest is. A new first touch means the old ones were lost.
export function hands(){
  const all=new Map(),lead=()=>[...all.values()].reduce((a,h)=>a&&a.far>h.far?a:h,null);
  return {lead,clear:()=>all.clear(),
    down(e,own){if(e.isPrimary)for(const h of all.values())if(h.type===e.pointerType)all.delete(h.id);all.set(e.pointerId,{...own,id:e.pointerId,type:e.pointerType,x:e.clientX,y:e.clientY,far:0});},
    move(e){const h=all.get(e.pointerId);if(h){const d=Math.hypot(e.clientX-h.x,e.clientY-h.y);if(d>12&&d>h.far)h.far=d;}return h;},
    // Lifting the finger at work ends the work for all; lifting another drops only that one.
    up(e){const h=all.get(e.pointerId);if(!h)return null;const done=h===lead(),dropped=done?[...all.values()].filter(o=>o!==h):[h];if(done)all.clear();else all.delete(h.id);return {lead:done?h:null,dropped};}};
}
// Where nothing under the finger can scroll, its slide must not become a page pan: the browser then cancels every finger on
// the screen and reports no new one, so a sliding palm would stop the hand that draws or drags. Two fingers still zoom.
export function refusePan(root){
  if(typeof root?.addEventListener!=='function')return;
  const over=(style,size,room)=>/auto|scroll/.test(style)&&size>room+1;
  const still=el=>{
    if(globalThis.visualViewport?.scale>1.01||!el.closest?.('.mission-page,.commission-page')||el.closest('input,textarea,select,video')||document.scrollingElement.scrollHeight>innerHeight+1)return false;
    for(;el;el=el.parentElement){const s=getComputedStyle(el);if(over(s.overflowY,el.scrollHeight,el.clientHeight)||over(s.overflowX,el.scrollWidth,el.clientWidth))return false;}
    return true;
  };
  // Once a lone finger has been held back, the fingers that join it are too, until all are lifted.
  let held=false;
  root.addEventListener('touchstart',e=>{if(e.touches.length===1)held=false;},{passive:true});
  root.addEventListener('touchmove',e=>{if(!e.cancelable)return;if(e.touches.length===1)held=still(e.target);if(held)e.preventDefault();},{passive:false});
}
// The action a drop or a tap-placement runs, and the dataset it receives.
export const dropData=(card,zone)=>({action:zone.dropAction,dataset:{id:card.id||zone.id,value:card.value||zone.zone,key:zone.key,kind:card.kind}});
