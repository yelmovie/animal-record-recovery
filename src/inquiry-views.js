import {MOTION_CLIPS,motionVideoURL,videoFrameAt} from './motion-video.js';
import {art,animal,btn,choice,esc,withParticle,icon} from './presentation.js';
import {shuffled} from './choice-order.js';
import {EXPERIMENTS,MOTIONS,frameAt,normalizeMotionPhoto} from './inquiry.js';
import {assetURL,workshopSprite,swimArtwork} from './assets.js';
import {ANIMALS} from './expedition.js';
// Natural reference artwork. The surrounding caption explains the observed feature.
export function anatomy(kind='web',level=3){
 const labels={web:'발가락 사이 물갈퀴',shell:'등딱지의 단단한 덮개',fur:'촘촘한 털 사이의 공기',hind:'굽혔다 펴는 뒷다리'};
 const picture=kind==='hind'?`<image href="${assetURL('rabbit')}" width="230" height="160"/>`:workshopSprite(kind,30,0,170,160);
 return `<svg class="anatomy" viewBox="0 0 230 160" role="img" aria-label="${labels[kind]||'몸의 특징'} 관찰 그림">${picture}</svg>`;
}
export function experimentDiagram(problem,level,outcome=true){
 // Water drops pushed back by the blade: a wider blade pushes more water, and the forward arrow grows with it.
 if(problem==='swim'){const width=40+level*30,x=172-width/2,drops=outcome?Array.from({length:level*4},(_,i)=>`<circle class="swim-water" cx="${x+8+(i*17)%(width-16)}" cy="${108+(i%3)*9}" r="${2+i%2}"/>`).join(''):'';
  return `<svg class="swim-comparison" viewBox="0 0 360 160" role="img" aria-label="위에서 본 오리발, 길이는 같고 폭만 ${EXPERIMENTS.swim.levels[level-1]} 바꾼 ${outcome?'시험 결과 모형':'미리보기'}"><rect width="360" height="160" rx="12" fill="#e4f1f1"/><path d="M${x} 28v107M${x+width} 28v107M108 18h128M108 128h128" stroke="#b1c7bd" stroke-dasharray="3 4" fill="none"/><image class="swim-blade" href="${swimArtwork('blade')}" x="${x}" y="15" width="${width}" height="116" preserveAspectRatio="none"/>${drops}<path d="M${x} 144h${width}m-${width} -4v8m${width} -8v8" stroke="#856a2f" fill="none" stroke-width="1.5"/><text x="172" y="157" text-anchor="middle">폭 · ${EXPERIMENTS.swim.levels[level-1]}</text><path d="M90 24v100m-4-100h8m-8 100h8" stroke="#51725e" fill="none" stroke-width="1.5"/><text x="16" y="66">길이는</text><text x="16" y="83">같아</text>${outcome?`<path class="go-arrow" d="M278 107V${90-level*19}m-7 8 7-8 7 8" fill="none" stroke="#476b42" stroke-width="4" stroke-linecap="round"/><text x="258" y="130">앞으로</text>`:'<text x="252" y="38">위에서</text><text x="252" y="55">본 모습</text>'}</svg>`;}
 if(problem==='protect')return `<svg viewBox="0 0 360 145" role="img" aria-label="덮개 범위: ${EXPERIMENTS.protect.levels[level-1]} 설명 모형"><image href="${assetURL('helmet')}" x="118" y="5" width="124" height="124" opacity=".22"/><svg x="122" y="7" width="116" height="${45+level*24}" style="width:116px;height:${45+level*24}px" viewBox="0 0 116 ${45+level*24}" overflow="hidden">${workshopSprite('dome',0,0,116,116)}</svg><text x="15" y="140">${withParticle(EXPERIMENTS.protect.levels[level-1])} 감싸는 덮개</text></svg>`;
 return `<svg viewBox="0 0 360 145" role="img" aria-label="${level}겹 ${outcome?'사이의 공기가 열의 이동을 줄이는 설명 모형':'구조 미리보기'}"><image href="${assetURL('coat')}" x="18" y="25" width="90" height="110"/>${Array.from({length:level},(_,i)=>`<g transform="translate(${112+i*42} 14)"><svg width="34" height="116" style="width:34px;height:116px;mix-blend-mode:darken" viewBox="207 110 86 23" preserveAspectRatio="none" overflow="hidden"><image href="${new URL('../assets/adventure/workshop-atlas.webp',import.meta.url).href}" width="300" height="300"/></svg></g>`).join('')}${outcome?Array.from({length:4-level},(_,i)=>`<path class="heat-flow" d="M260 ${42+i*30}h65l-12-8m12 8-12 8" fill="none" stroke="#c18145" stroke-width="4"/>`).join(''):''}<text x="27" y="19">몸</text><text x="267" y="137">바깥</text></svg>`;
}
export function sourceView(d){const kind={swim:'web',protect:'shell',warm:'fur'}[d.problem]||'web';return `<div class="source-study"><button class="source-art" data-action="feature-zoom" data-kind="${kind}" aria-label="동물 특징 크게 보기">${anatomy(kind)}</button><div><b>${withParticle(EXPERIMENTS[d.problem]?.source||'물갈퀴')} 살펴봐</b><p>${{web:'발가락 사이의 막이 넓은 면을 만들어.',shell:'단단한 등딱지가 몸을 감싸.',fur:'촘촘한 털 사이에 공기가 머물러.'}[kind]}</p><p>${d.feature?'특징을 골랐어 ✓':'그림을 살펴보고 빌릴 특징을 골라 줘.'}</p></div></div>`;}
export function motionDiagram(id,phase=0){
 const m=MOTIONS[id];if(!m)return '';const f=frameAt(phase),x=f*32,y=id==='rabbit'&&f===2?-25:0;let body='';
 const eye='<circle cx="181" cy="46" r="4" fill="#294b3d"/>';
 if(id==='rabbit')body='<ellipse cx="120" cy="81" rx="48" ry="29" fill="#c7bda5"/><circle cx="168" cy="55" r="25" fill="#c7bda5"/><path d="m156 40-6-29m20 26 8-29" stroke="#b4a78d" stroke-width="12" stroke-linecap="round"/>'+eye+'<path d="M108 89l'+(f===1?'-44 23 28 5':'-14 11 18 16')+'M148 89l10 23" stroke="#776b56" stroke-width="9" stroke-linecap="round" fill="none"/>';
 if(id==='frog')body='<ellipse cx="123" cy="76" rx="44" ry="25" fill="#9ab67b"/><ellipse cx="165" cy="63" rx="33" ry="22" fill="#9ab67b"/><circle cx="177" cy="45" r="9" fill="#b8ce91"/>'+eye+'<path d="M112 87l'+(f===1?'-45 25 30 3':'-10 15 17 12')+'M109 61l'+(f===1?'-44-18 26-3':'-13-19 24-9')+'M160 77l13 20M160 50l13-18" stroke="#557b42" stroke-width="8" stroke-linecap="round" fill="none"/><path d="m'+(f===1?'71 107-20 16 31-6':'118 109-10 19 25-7')+'Z" fill="#d7b85a"/>';
 if(id==='duck')body='<ellipse cx="119" cy="79" rx="49" ry="27" fill="#bba784"/><path d="M149 73q-10-43 19-46q32 0 26 33l-32 30" fill="#56836a"/><path d="m189 46 28 8-30 6Z" fill="#e4b654"/>'+eye+'<path d="M89 69q35-15 47 13q-26 20-47-13" fill="#88735f"/><path d="M122 100l'+(f===1?'-26 14':'12 9')+'" stroke="#bb8545" stroke-width="6"/><path d="m'+(f===1?'96 111-28 10 27 7':'134 105 26 8-22 12')+'Z" fill="#e7b455"/>';
 if(id==='marine')body='<path d="M88 68 52 '+(f===1?'40':'53')+'v'+(f===1?'59':'35')+'Z" fill="#88b4c6"/><ellipse cx="133" cy="69" rx="51" ry="26" fill="#8ab3c1"/><path d="m116 46 24-20 9 22m-27 40 19 23 11-23" fill="#558c9c"/><path d="m143 61-18 14 22 5" fill="#598a9c"/><circle cx="165" cy="64" r="4" fill="#294b3d"/>';
 if(id==='butterfly')body='<ellipse cx="129" cy="71" rx="7" ry="31" fill="#55633c"/><circle cx="129" cy="39" r="9" fill="#55633c"/><path d="m125 34-10-13m18 13 10-13" fill="none" stroke="#55633c" stroke-width="3"/>'+[-1,1].map(side=>'<g transform="translate(129 65) scale('+side*(f===1?.45:1)+' 1)"><ellipse cx="-27" cy="-10" rx="25" ry="32" fill="#e8c765" stroke="#8e8951" stroke-width="3"/><ellipse cx="-22" cy="30" rx="20" ry="23" fill="#dab36b" stroke="#8e8951" stroke-width="3"/></g>').join('')+[-1,1].map(side=>[0,1,2].map(n=>'<path d="M129 '+(63+n*10)+'l'+side*16+' 8" stroke="#55633c" stroke-width="2"/>').join('')).join('');
 if(id==='crab')body='<ellipse cx="130" cy="70" rx="38" ry="24" fill="#ca9872"/>'+[-1,1].map(side=>[0,1,2,3].map(n=>'<path d="M'+(130+side*26)+' '+(57+n*8)+'l'+side*(26+n*3)+' '+(-13+n*8)+'l'+side*(f===1?10:-5)+' 16" fill="none" stroke="#a67754" stroke-width="5" stroke-linecap="round"/>').join('')+'<path d="M'+(130+side*23)+' 50l'+side*22+'-20m0 0-9-9m9 9 8-11" fill="none" stroke="#a67754" stroke-width="8" stroke-linecap="round"/>').join('')+'<path d="M119 49v-12m22 12v-12" stroke="#a67754" stroke-width="5"/><circle cx="119" cy="35" r="4" fill="#294b3d"/><circle cx="141" cy="35" r="4" fill="#294b3d"/>';
 const surface=m.kind==='swim'?'#8cb9c4':m.kind==='fly'?'#dae8ed':'#a9b880';
 return '<svg class="motion-model" viewBox="0 -25 360 180" role="img" aria-label="'+m.frames[f]+'"><path d="M10 133h340" stroke="'+surface+'" stroke-width="5"/><g transform="translate('+x+' '+y+')">'+body+'</g>'+(f===1?(id==='butterfly'?'<path d="M129 110v25l-7-10m7 10 7-10" stroke="#508f9b" stroke-width="3" fill="none"/>':'<path d="M85 139H25l12-7m-12 7 12 7" stroke="#508f9b" stroke-width="3" fill="none"/>'):'')+'</svg>';
}
// Scene captions name the moving body part after playback or a saved observation.
export const motionCaption=(id,frame,open)=>open?MOTIONS[id].frames[frame]:'';
// One line for what to do now: before play, playing, ready to shoot, photo taken (next animal or all done).
export function motionGuide({video=true,viewed=false,ready=false,playing=false,loading=false,done=false,next='',allDone=false,extra=false,ask=false}={}){
 if(ask)return '먼저 예상을 골라 봐. 고르면 영상이 열려.';
 if(!video)return done?'관찰 기록을 남겼어! 다른 동물도 살펴봐.':'움직임 설명 그림을 살펴보고 관찰 기록을 남겨 봐.';
 const after=extra?'다른 구역도 둘러봐.':allDone?'세 마리의 기록을 모았어. 다음 활동으로 이어져.':next?'다음은 '+withParticle(next,'이야/야')+'.':'';
 if(done&&!(viewed&&ready))return (extra?'추가 사진을 골랐어! ':allDone?'세 마리 사진을 모두 골랐어! ':'사진을 골랐어! ')+after+' 다른 장면을 원하면 다시 재생해.';
 if(viewed&&!ready)return '지금 장면을 불러오는 중이야. 잠깐 기다려 줘.';
 if(done)return '사진을 기록했어. '+after;
 if(loading)return '영상을 불러오고 있어. 잠깐 기다려 줘.';
 if(!viewed)return '가운데 재생 버튼을 먼저 눌러 봐.';
 return playing?'마음에 드는 순간에 ‘전시 사진 찍기’를 눌러 봐.':'원하는 순간에 사진을 찍어 봐. 멈추고 찍어도 돼!';
}
// Prediction tag (item 1) and moment tag (item 2) on the photo card. Any moment still counts; the tag only says
// whether the moving part shows, and a retake is optional.
export const guessLabel=(id,pred)=>pred?MOTIONS[id].guess[pred==='part'?0:1]:'';
export function momentNote(id,frame){
 const m=MOTIONS[id];if(!m||![0,1,2].includes(frame))return '';
 if(frame===m.target)return '<p class="moment-tag good">'+icon('check')+' 움직이는 '+withParticle(m.part,'이/가')+' 잘 보여!</p>';
 return '<p class="moment-tag retry">'+(frame<m.target?'아직 '+withParticle(m.part,'이/가')+' 움직이기 전이야.':withParticle(m.part,'이/가')+' 움직이고 난 뒤야.')+' 다시 찍어 볼까?</p>';
}
export function motionPhotoResult(id,photo,pred,frame){
 const name=ANIMALS[id]?.name||'동물',guess=pred?'<p class="guess-result">내 예상 <b>'+guessLabel(id,pred)+'</b> · '+(pred==='part'?'예상대로':'예상과 달라')+'</p>':'';
 return '<div class="motion-photo-result">'+btn('<img src="'+photo.dataURL+'" width="'+photo.width+'" height="'+photo.height+'" alt="'+name+'의 내가 찍은 전시 사진">','motion-photo','motion-photo-thumb','data-id="'+id+'" aria-label="'+name+' 전시 사진 크게 보기"')+'<div><b>'+icon('check')+' 전시 사진 준비 완료</b>'+guess+momentNote(id,frame)+'<small>다른 순간을 찍으면 이 사진이 바뀌어.</small></div></div>';
}
export function motionView(id,v={},captured){
 const m=MOTIONS[id];if(!m)return '';
 const phase=v.motionPhase||0,useVideo=Object.hasOwn(MOTION_CLIPS,id)&&!v.failedMotionVideos?.includes(id),frame=useVideo?videoFrameAt(id,phase):frameAt(phase);
 const name=ANIMALS[id]?.name||({camel:'낙타',penguin:'펭귄'}[id])||'동물',open=captured!==undefined;// the live player opens the caption once the clip has been watched (adventure-app motionCaption)
 if(m.optional&&!useVideo)return '<div class="motion-observer motion-error" data-motion="'+id+'"><h2>'+name+' 관찰 영상</h2><img class="motion-video" src="'+motionVideoURL(id,'webp')+'" alt="'+name+' 관찰 영상의 한 장면"><p>영상을 불러오지 못했어. 사진은 재생할 수 있을 때 찍어 줘.</p>'+btn('영상 다시 불러오기','motion-retry','primary','data-id="'+id+'"')+'</div>';
 const pred=v.motionPrediction,ask=!pred&&captured===undefined;
 // Item 1: pick where it moves before the clip opens; the still first frame stands in for the player until then.
 if(ask){const options=shuffled('motion-guess:'+id,[['part',m.guess[0]],['other',m.guess[1]]]);
  return '<div class="motion-observer motion-asking" data-motion="'+id+'"><header class="motion-channel"><span class="motion-channel-icon">'+icon('camera')+'</span><div><span>하루와 모리의 동물 영상관</span><h2>'+name+'의 생활 관찰</h2></div><span class="motion-photo-count">예상 → 영상 → 사진</span></header><div class="motion-player motion-guess-stage"><img class="motion-still" src="'+motionVideoURL(id,'webp')+'" alt="'+name+' 영상의 첫 장면"></div><section class="motion-guess" aria-labelledby="guess-'+id+'"><h3 id="guess-'+id+'">'+withParticle(name,'은/는')+' 어느 부분으로 움직일까?</h3><div class="inline-options">'+options.map(([val,label])=>choice(label,'motion-predict',val,false,'data-id="'+id+'"')).join('')+'</div></section><div class="motion-photo-toolbar"><p data-motion-ready role="status">'+motionGuide({ask:true})+'</p></div></div>';}
 const visual=useVideo?'<video class="motion-video" src="'+motionVideoURL(id)+'" poster="'+motionVideoURL(id,'webp')+'" preload="none" muted playsinline aria-label="'+name+'의 움직임 관찰 영상"></video>':motionDiagram(id,phase);
 const done=captured!==undefined,photo=normalizeMotionPhoto(v.motionPhoto);
 const fullscreenButton=useVideo?btn('<span data-motion-fullscreen-icon>'+icon('expand')+'</span>','motion-fullscreen','motion-fullscreen','aria-label="동영상 전체화면 보기" title="전체화면 보기"'):'';
 const playButton=btn('<span data-motion-play-icon>'+icon(v.motionPlaying?'pause':'play')+'</span><span class="sr-only" data-play-label>'+(v.motionPlaying?'일시정지':'재생')+'</span>','motion-play','motion-control-play',`aria-label="${v.motionPlaying?'일시정지':'재생'}"`);
 const cameraButton=btn(icon('camera')+'<span>'+(photo?'다시 찍기':useVideo?'전시 사진 찍기':'관찰 기록')+'</span>','motion-capture','primary motion-photo-capture','data-id="'+id+'" aria-label="'+(photo?'다시 찍기':useVideo?'전시 사진 찍기':'관찰 기록')+'"'+(useVideo?' disabled':''));
 const player='<div class="motion-player '+(v.motionPlaying?'is-playing':'')+'">'+visual+btn(icon('play'),'motion-play','motion-start-button video-play-overlay',`aria-label="${name} 영상 재생" ${v.motionPlaying?'hidden':''}`)+'<span class="motion-player-badge">'+(useVideo?'동물 관찰 영상':'움직임 설명 그림')+'</span>'+fullscreenButton+cameraButton+'<div class="motion-player-controls">'+playButton+'<input type="range" id="motion-phase" min="0" max="100" step="0.1" value="'+phase+'" aria-label="영상 탐색"><span class="motion-time"><span data-motion-current>0:00</span> / <span data-motion-duration>0:05</span></span>'+btn(v.motionSlow?'보통 속도':'느리게','motion-slow','motion-speed')+'</div></div>';
 const frameSaved=v.motionEvidence?.frame,result=photo?motionPhotoResult(id,photo,pred,frameSaved):done?'<p class="motion-legacy-record">이전 관찰 기록을 보관 중이야. 영상을 재생해 새 전시 사진도 남겨 봐.</p>':'';
 return '<div class="motion-observer '+(done?'motion-complete':'')+'" data-motion="'+id+'"><header class="motion-channel"><span class="motion-channel-icon">'+icon('camera')+'</span><div><span>하루와 모리의 동물 영상관</span><h2>'+name+'의 생활 관찰</h2></div><span class="motion-photo-count">한 마리 · 한 장</span></header>'+player+(pred?'<p class="motion-guess-tag">'+icon('search')+' 내 예상 <b>'+guessLabel(id,pred)+'</b></p>':'')+'<p class="motion-caption">'+motionCaption(id,frame,open)+'</p><div class="motion-photo-toolbar"><p data-motion-ready role="status" data-next="'+esc(v.motionNext||'')+'"'+(v.motionAllDone?' data-all-done':'')+(v.motionExtra?' data-extra':'')+'>'+motionGuide({video:useVideo,done,next:v.motionNext,allDone:v.motionAllDone,extra:v.motionExtra})+'</p>'+(!useVideo?btn('영상 다시 불러오기','motion-retry','secondary','data-id="'+id+'"'):'')+'</div>'+result+'</div>';
}
