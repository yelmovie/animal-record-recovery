import {saveCertificatePng} from './certificate-png.js';
import {mountCertificateWax} from './certificate-wax.js';
import {mountCrossing,CROSS_MS} from './animal-motion.js';
import {mountBroadcastAudio} from './broadcast-audio.js';
import {researchDiaryView} from './research-report.js';
import {createRecordStorage,storageMessage} from './record-storage.js';
import {mountFlashlight,clueFoundView,flashlightGuessView,journeyEvidenceView} from './flashlight.js';
import {normalizeStudio,studioIntroNext,studioHint} from './studio.js';
import {mountStudio,downloadStudioArtwork} from './studio-runtime.js';
import {createMotionPlayer,videoFrameAt,toggleMotionFullscreen,motionVideoURL} from './motion-video.js';
import {createChoiceLock} from './choice-lock.js';
import {createStoryPlayer} from './story-player.js';
import {conceptView,createConceptPlayer} from './concept-video.js';
import {replayItem,replayUnlocked,LAB_CONCEPT} from './concepts.js';
import {normalizeExperiment,normalizeMotionPhoto,workshopDesignNext,frameAt,MOTIONS,MOTION_KEY_FRAME} from './inquiry.js';
import {motionPhotoResult,motionGuide,motionDiagram,motionCaption,anatomy} from './inquiry-views.js';
import {LINKS,clueOf,linkAnimal,COMPARE_FOCUS,FOREST_TOTAL,compareDone,swimTrial,swimKey,STAGES,ANIMALS,DOME_ZONES,SORT_ANIMALS,CRITERIA,OWN_CRITERIA,OBSERVABLE,OBSERVATIONS,OBSERVE_PAIRS,OBSERVE_REQUIRED,nextObservation,forestAnswerCount,COMPARES,SCAN_3D,HABITATS,DISCOVERIES,CASES,CLUE_ENERGY,FEATURES,STRUCTURES,PROBLEMS,PRODUCTS,STORAGE_KEY,freshExpedition,restoreExpedition,isStageOpen,expeditionResume,countStage,claimTask,taskReady,taskHint,taskMistake,testDesign,reportDesigns,selectDesignProblem,motionOpen,discoveryCaption,domeCaption,noteTry,forestFirstTries,rowFirstTries,FIRST_SORT,FIRST_REASON_MAX,firstSortDone,firstSortStep,chooseFirstCriterion,placeFirstSort,claimFirstSort} from './expedition.js';
import {art,animal,mori,icon,btn,esc,withParticle,toolArt,workshopArrow} from './presentation.js';
import {header,page,questPanel,mapTip,settingsContent,notebookContent,toolContent,commissionLetter,investigationNext,hasSound} from './shell-views.js';
import {mountNpcVoice,npcDialogue} from './npc-dialogue.js';
import {installPopupVoice,stopLine} from './popup-voice.js';
import {createNavigation} from './navigation.js';
import {playSound,silence,playMusic,stopMusic,duckMusic,setMusicVolume,setMusicCalm,setSoundVolume,encounterSound,preloadSounds,ENCOUNTER_SOUNDS,REWARD_SOUNDS,STAGE_OPEN_SOUNDS,musicDucked} from './audio.js';
import {bindRewardSound,rewardSlotsHtml,awardRewardCard,newRewardCards,rewardCardDue} from './village-rewards.js';
import {enableDrag,dropData,hands,refusePan} from './drag.js';
import {can3d,mount3d,disable3d,warm3d} from './view3d.js';
import {partOptions,partPower,crossedLinks,linkDone,stuckReason,tryCourse} from './link-course.js';
import {RELAY_SECTIONS,relayAnimals,relayCheck,relayCross,relayNext} from './relay.js';
import {RELAY_TITLE} from './relay-views.js';
import {COMMISSIONS,ownSortBins,ensureCampaign,campaignDraft,requestDraft,explorationAnswers,pairedOptions,campaignDone,campaignReady,campaignOpen,chooseCommission,claimCommission,claimRequest,campaignHint,runCommissionTrial,restoredPlaces,campaignReport,requestParts,requestCards,cardReady,requestGap,firstOpenCard} from './campaign.js';

export function openFromLanding(action){
const app=document.querySelector('#app'),dialog=document.querySelector('#dialog'),navigation=createNavigation();
const pageHistory=globalThis.history;let browserDepth=pageHistory?.state?.appDepth||0,fromBrowser=false;const compareMisses={};// browser entries this app added (see popstate below)
const recordStore=createRecordStorage({getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)});
const loadedRecord=recordStore.read();
let s=loadedRecord.state||freshExpedition(),storageOK=['ok','empty'].includes(loadedRecord.status);
ensureCampaign(s);
// Teacher previews use a separate in-memory copy of the student's records.
let studentSnapshot=null,autoRun=null,activityTimer=null;
// An incorrect observation needs a second look at that same part, even after switching animals.
const pendingRelooks=new Set();
function activeRelook(){
  const id=OBSERVATIONS[s.activeAnimal]?.[focusIndex]?.id;
  return pendingRelooks.has(id)?id:null;
}
let clearNpcVoice=null,completionTimer=null,completionRoute=null,pendingRestoration=null;
let compareFocus={},relayConclusion='',linkTry=null,swimTest=null,cast=null,choiceLock=null,commissionIndex=0,requestCard=null,caseHint=false,evidenceOpen=false,motionPlayer=null,storyPlayer=null,conceptPlayer=null;
const failedMotionVideos=new Set();
// The lens and the idea sketch follow the finger at work (see hands in drag.js); a palm's line is taken off again.
const lensHands=hands(),sketchHands=hands();
let screen='home',stage=s.stage,step=s.step[stage]||0,selectedStage=stage,feedback=null,map=null,arrived=true,activeHabitat='forest',zoom=false,labSummary=false,focusIndex=0,clueIndex=0,motionPhase=0,motionPlaying=false,motionSlow=false,motionRAF=null,motionTime=0,sketching=false,report=null,restoredFlash=null,picked=null,viewer=null,tilt=false,questOpen=false,autoEnter=false;
let mapOverview=restoredPlaces(s).length===STAGES.length,mapPan=false;
// Parts pinned on the 3D specimen this visit (not saved: a found part stays pinned through s.observed).
const pinned=new Set(),looked=new Set();
// Stage 3's last activity (relay): which place, the chosen animal and the step (pick → ready → run → done). Only crossed places are saved.
let relay=null;
// Broadcast cards heard (or skipped) this visit: a finished script waits for its broadcast before the next card opens.
const heardBroadcasts=new Set(),broadcastKey=card=>[stage,card.part,card.animal||card.rows.map(r=>r.key).join('+')].join(':');
const round=()=>Math.floor(step/2);
const view=()=>({locked:lockedKind()?{kind:choiceLock.kind,todo:choiceLock.lock.todo()}:null,cast,swimTest,linkTry,relayConclusion,compareFocus:compareFocus[round()]??Object.keys(s.compares?.[round()]||{})[0],relook:activeRelook(),screen,stage,step,commissionIndex,requestCard,caseHint,evidenceOpen,heardBroadcasts:[...heardBroadcasts],selectedStage,arrived,activeHabitat,zoom,labSummary,focusIndex,clueIndex,motionPhase,motionPlaying,motionSlow,failedMotionVideos:[...failedMotionVideos],sketching,report,feedback,restoredFlash,picked,questOpen,mapOverview,mapPan,autoRunning:!!autoRun,use3d:screen==='mission'&&(stage===3||stage===1&&step%2===0)&&can3d(),pinned:[...pinned],looked:[...looked],relay,tilt,tiltable:typeof DeviceOrientationEvent!=='undefined',canGoBack:navigation.canGoBack});
function save(){
  s.stage=stage;s.step[stage]=step;
  if(studentSnapshot){const status=document.querySelector('.save-label');if(status)status.textContent='교사용 미리보기 · 학생 기록 보존 중';return;}
  storageOK=recordStore.write(s);
  const status=document.querySelector('.save-label');if(status)status.textContent=storageOK?'이 기기 브라우저에 저장됨':'저장 공간 확인';
  const warning=document.querySelector('#storage-warning');
  if(!storageOK){warning?.remove();app.insertAdjacentHTML('afterbegin','<div id="storage-warning" role="alert"><span>'+esc(storageMessage(recordStore.status))+'</span></div>');}
  if(storageOK)warning?.remove();
}
// Keep long sets of records on named, persistent pages instead of stacking them.
const panelPages=new Map();
const panelKey=(selector,group=0)=>[screen,stage,step,commissionIndex,selector,group].join(':');
function setupPanels(){
  const tabs=(selector,childSelector,labels)=>{
    app.querySelectorAll(selector).forEach((host,group)=>{
      const panels=[...host.querySelectorAll(childSelector)];if(panels.length<2)return;
      const key=panelKey(selector,group);
      // The gallery opens on the room of the place the learner just finished, not always room 1.
      let current=Math.min(panelPages.get(key)??(selector==='.museum-exhibits'?Math.max(0,stage-1):0),panels.length-1);
      const gallery=selector==='.museum-exhibits';
      const nav=document.createElement('nav');nav.className='panel-tabs';
      nav.setAttribute('aria-label',gallery?'전시실 선택':'내용 선택');
      panels.forEach((panel,i)=>{
        const button=document.createElement('button');button.type='button';button.className='btn quiet';
        const num=document.createElement('span');num.className='tab-num';num.textContent=String(i+1);
        if(gallery){
          button.setAttribute('aria-label',(i+1)+'번 '+panel.getAttribute('aria-label'));
          button.innerHTML=icon(panel.dataset.roomIcon);
          button.prepend(num);
        }else button.append(num,labels?.[i]||panel.querySelector('h2,h3,b,legend')?.textContent||`${i+1}번 기록`);
        button.addEventListener('click',()=>{
          current=i;panelPages.set(key,i);update();
          if(gallery){host.scrollTop=0;panels[i].scrollTop=0;}
        });
        nav.append(button);
      });
      // Steps read as a sequence: finished panels get a check, and once the open one is finished the next tab says "다음".
      const finished=p=>p.classList.contains('done')||(()=>{const groups=[...p.querySelectorAll('.choices,.problem-options,.design-choices')],name=p.querySelector('#invention-name');return groups.length>0&&groups.every(g=>g.querySelector('.selected'))&&(!name||!!name.value.trim());})();
      function update(){const done=panels.map(finished);if(selector==='.design-options')done[2]=!!(s.designs[0].structure&&s.designs[0].spot);const next=selector!=='.design-options'&&done[current]?done.findIndex((d,i)=>i>current&&!d):-1;panels.forEach((p,i)=>{p.hidden=i!==current;nav.children[i].setAttribute('aria-pressed',String(i===current));nav.children[i].classList.toggle('tab-done',done[i]);nav.children[i].classList.toggle('tab-next',i===next);});
        if(['.design-options','.experiment-lab','.lab-summary'].includes(selector))syncWorkshopCue();
        if(selector==='.case-activity'&&stage===4&&step%2===0){
          const a=s.cases[round()],next=investigationNext(a,current===1),button=app.querySelector?.('.mission-footer > .primary'),hint=app.querySelector?.('.investigation-next');
          if(button){button.innerHTML=esc(next.label)+' '+icon('arrow');button.dataset.action=next.action;button.classList.toggle('action-cue',!!a.candidate&&!next.why);if(next.why){button.setAttribute('aria-disabled','true');button.dataset.why=next.why;}else{button.removeAttribute('aria-disabled');delete button.dataset.why;}}
          if(hint)hint.innerHTML=icon('arrow')+' '+esc(next.hint);
        }
      }
      if(selector==='.design-options')host.addEventListener('input',update);
      host.prepend(nav);host.classList.add('paged-panel');update();
    });
  };
  tabs('.museum-exhibits',':scope > .museum-exhibit');
  tabs('.museum-broadcast-scenes',':scope > .museum-broadcast-scene',['숲과 바다','연못과 꽃밭','사막과 추운 바다'].filter((_,i)=>campaignDone(s,3,i)));
  // The landscape certificate shows every invention together, without name tabs.
  tabs('.case-activity',':scope > section',step%2?['사는 곳','움직이는 방법']:['동물 선택','근거 연결']);
  tabs('.verify-steps',':scope > .verify-step',['검증','이유 찾기','기준 고치기']);
  tabs('.design-options',':scope > section',['문제·이름 정하기','특징 관찰','부품 붙이기']);
  // A compact viewport switches the two complete lab panels without losing any inputs.
  if(typeof matchMedia==='function'&&matchMedia('(max-height: 600px), (max-width: 700px)').matches){
    tabs('.experiment-lab',':scope > section',['모양 시험','결과 비교']);
    tabs('.lab-summary',':scope > section',['결과 비교','내 생각']);
  }
}
// Point at the next choice group, field or button, even when its panel is closed.
const workshopTab={problem:0,name:0,feature:1,part:2,place:2,move:2};
let repairingWorkshop=false;
function nextWorkshopDesign(){
  const d=s.designs[0],held=picked?.ref?.startsWith('part-'),next=workshopDesignNext(d,held);
  if(next!=='continue')return next;
  if(held)return 'place';
  if(!repairingWorkshop)return next;
  const checked=testDesign(d);
  return !checked.feature?'feature':!checked.structure?'part':!checked.spot?'move':next;
}
const workshopTargets={
  problem:['.problem-options','해결할 문제를 골라 줘.'],
  name:['.design-name > label'],
  feature:['.design-choices','빌릴 동물의 특징을 골라 줘.'],
  part:['.part-tray','붙일 부품을 골라 줘.'],
  place:['.design-bench > .assembly','그림에서 붙일 자리를 눌러 줘.'],
  move:['.design-bench > .assembly','붙인 부품을 눌러 다른 자리로 옮겨 봐.'],
  continue:['.mission-footer [data-action="advance"]']
};
function syncWorkshopCue(){
  if(screen!=='mission'||stage!==5||step!==0||swimTest?.open)return;
  const main=app.querySelector?.('.mission-page.stage-5');
  if(!main)return;
  const d=s.designs[0];
  const next=nextWorkshopDesign();
  const [selector,hint]=workshopTargets[next];
  let target=main.querySelector(selector);
  let tab=main.querySelectorAll('.design-options > .panel-tabs > .btn')[workshopTab[next]];
  const hidden=target?.closest('[hidden]');
  if(!tab&&hidden){
    const host=hidden.parentElement,panels=[...host.querySelectorAll(':scope > section')];
    tab=host.querySelector(':scope > .panel-tabs')?.children[panels.indexOf(hidden)];
  }
  const tabNumber=tab?.getAttribute('aria-pressed')==='false'?tab.querySelector('.tab-num'):null;
  if(tabNumber)target=tab;
  if((next==='continue'&&!taskReady(s,5,step))||target?.matches(':disabled,[aria-disabled="true"]'))target=null;
  const previous=main.querySelector('[data-workshop-next]');
  if(previous===target&&previous?.dataset.workshopNext===next)return;
  previous?.removeAttribute('data-workshop-next');
  main.querySelector('.workshop-guide')?.remove();
  main.querySelector('.workshop-arrow')?.remove();
  if(!target)return;
  target.dataset.workshopNext=next;
  if(tabNumber)tabNumber.insertAdjacentHTML('beforeend',workshopArrow('down'));
  else if(hint)target.insertAdjacentHTML(target.matches('.assembly')?'afterbegin':'beforebegin','<p class="workshop-guide" role="status">'+workshopArrow('down')+esc(hint)+'</p>');
  else target.insertAdjacentHTML('afterbegin',workshopArrow(target.tagName==='LABEL'?'down':undefined));
}
function progressWorkshopDesign(){
  if(screen!=='mission'||stage!==5||step!==0||sketching)return;
  const tab=workshopTab[nextWorkshopDesign()];
  if(tab!==undefined){
    const button=app.querySelectorAll?.('.design-options > .panel-tabs > .btn')[tab];
    if(button?.getAttribute('aria-pressed')==='false')button.click();
  }
}
let villageFactory=null,villageImport,mapRender=0,mapFailed=false,mapModuleFailed=false;
let renderedRoute='',unmountStudio=null,unmountFlashlight=null,unmountBroadcast=null;
// The village theme plays everywhere except the map finale dialog and the ending (certificate) screen, which play the finale song.
// Music keeps quiet while a story or concept video is open (the intro film carries the village theme and the outro film the finale song).
// Voices duck it by label (duckMusic), so this redraw-time sync never brings the volume back in the middle of a line.
// finaleSongAt holds the finale song back until the card-collection jingle has rung out (the dialog itself opens at once).
let mapFinale=false,finaleSongAt=0;
const clock=()=>globalThis.performance?.now?.()??Date.now();
// With the voice switch off the story films play muted (their lines are mixed into the film sound), so the music
// keeps playing through them: the village theme under the intro, the finale song under the outro (the songs each film carries).
function syncMusic(){const film=(screen==='intro'||screen==='outro')&&s.voiceOn!==false;setSoundVolume(s.soundVolume??.8);setMusicVolume(s.musicVolume);setMusicCalm(screen==='mission'||screen==='commission');playMusic(s.musicOn===false||film||conceptPlayer?null:mapFinale&&clock()>=finaleSongAt||screen==='ending'||screen==='outro'?'finale':'village');}
// Turning sound off also stops a line that is being read (popup, resident, broadcast); each one releases its own music duck.
// Voices (popup lines, residents, broadcast, concept captions) have their own switch and play at the level they always had
// with the default effects volume, so the effects slider no longer moves them.
const VOICE_VOLUME=.8,voiceOn=()=>s.voiceOn!==false,voiceVolume=()=>VOICE_VOLUME;
function stopVoices(){stopLine();unmountBroadcast?.stop?.();for(const el of document.querySelectorAll('audio'))el.pause?.();}
function render(){
  clearActivityProgress();
  // The certificate date is kept once, the first time all five places are back (not in the teacher preview).
  if(!s.finishedOn&&!studentSnapshot&&restoredPlaces(s).length===5){const now=new Date();s.finishedOn=new Date(now-now.getTimezoneOffset()*6e4).toISOString().slice(0,10);save();}
  unmountBroadcast?.();unmountBroadcast=null;
  unmountFlashlight?.();unmountFlashlight=null;
  unmountStudio?.();unmountStudio=null;
  if(screen!=='mission'||stage!==5)swimTest=null;
  if(screen==='mission'&&stage===5&&step===1){step=claimTask(s,5,1).ok?2:0;s.step[5]=step;repairingWorkshop=step===0;}
  // Old drawing and introduction bookmarks now open the same editor.
  if(screen==='mission'&&stage===5&&step>=2){
    step=2;s.step[5]=step;
    s.studio??=normalizeStudio(s.studioRecord);
  }
  if(screen==='mission'&&stage===3&&step===4)relay??={section:relayNext(s),phase:'pick',animal:'',note:'',wrong:'',hint:false,token:0,used:{}};else relay=null;
  // A request opens on its first unfinished card and then stays where the learner moves it.
  if(screen==='commission'&&requestCard===null)requestCard=firstOpenCard(s,stage,requestParts(stage,commissionIndex));
  const route=[screen,stage,step,activeHabitat,s.activeAnimal,screen==='commission'?requestCard:''].join(':');
  const scroll=route===renderedRoute?[...app.querySelectorAll('.request-part,.motion-observer,.lens-notes')].map(el=>el.scrollTop):[];
  const expanded=route===renderedRoute?[...app.querySelectorAll('.commission-evidence')].map(el=>el.open):[];
  const notePages=route===renderedRoute?[...app.querySelectorAll('.note-book')].map(el=>[...el.querySelectorAll('.note-page')].findIndex(p=>p.classList.contains('on'))):[];
  renderedRoute=route;
  syncMusic();
  storyPlayer?.destroy();storyPlayer=null;
  stopMotionFrame();
  motionPlayer?.destroy();motionPlayer=null;
  visitRoute(routeNow());
  const active=document.activeElement,data=active?.dataset?.action?{...active.dataset}:null;
  mapRender++;map?.destroy();map=null;mapFailed=false;mapModuleFailed=false;
  if(screen==='map')arrived=!isStageOpen(s,selectedStage)||s.mapPosition===String(selectedStage);
  const flashed=restoredFlash;app.innerHTML=header(s,{...view(),rewardSlots:screen==='map'?rewardSlotsHtml(s.mapEncounters):''})+page(s,view());restoredFlash=null;
  if(screen==='ending'){const paper=document.querySelector('.cert-paper');if(paper)mountCertificateWax(paper,{label:'자연 기록\n연구원 인증',onImpact:()=>playSound(s.soundEnabled,'encounter-heavy')});}
  setupPanels();syncWorkshopCue();
  const swimVideo=app.querySelector?.('.swim-film');
  if(swimVideo){
    // The poster and the next button remain usable even offline or when playback is blocked.
    const showPoster=()=>{swimVideo.hidden=true;};
    swimVideo.addEventListener('error',showPoster,{once:true});
    if(swimVideo.error)showPoster();
    else if(!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
      swimVideo.muted=true;
      swimVideo.play()?.catch(()=>{ /* Native controls let the learner start playback. */ });
    }
  }
  for(const actor of app.querySelectorAll('.cast-animal.at-end,.link-course-animal.go'))mountCrossing(actor);
  unmountBroadcast=mountBroadcastAudio(app,{dialog,enabled:voiceOn,volume:voiceVolume,duck:()=>duckMusic('broadcast'),onStart:()=>{clearActivityProgress();resetNpcDialogue();stopMotion();map?.pause?.();},onFinish:()=>{
    const card=screen==='commission'?requestCards(s,stage,requestParts(stage,commissionIndex))[requestCard]:null;if(card?.kind==='broadcast')heardBroadcasts.add(broadcastKey(card));
    if(screen==='commission'&&!requestParts(stage,commissionIndex).every(part=>campaignDone(s,stage,part)))progressRequest();
  }});
  unmountFlashlight=mountFlashlight(app.querySelector?.('[data-flashlight]'),{onSelect(index){act('flashlight-clue',{dataset:{value:String(index)}});}});
  if(app.querySelector?.('[data-studio]'))unmountStudio=mountStudio(app,{getStudio:()=>s.studio,onChange:next=>{s.studio=next;save();}});
  app.querySelectorAll('.request-part,.motion-observer,.lens-notes').forEach((el,i)=>{if(scroll[i]!==undefined)el.scrollTop=scroll[i];});
  app.querySelectorAll('.commission-evidence').forEach((el,i)=>{if(expanded[i]!==undefined)el.open=expanded[i];});
  app.querySelectorAll('.note-book').forEach((el,i)=>{if(notePages[i]>0)turnNotePage(el,notePages[i],false);});
  const storyHost=app.querySelector?.('[data-story]');
  if(storyHost)storyPlayer=createStoryPlayer(storyHost,{onEnd:finishStory,volume:s.voiceOn===false?0:s.soundEnabled?(s.soundVolume??.8):s.musicOn!==false?(s.musicVolume??.5):0});
  // Every close-up photo opens large on tap (all animals, every screen that shows one).
  app.querySelectorAll?.('.detail-crop').forEach(el=>{el.dataset.action='photo-zoom';el.setAttribute('role','button');el.tabIndex=0;el.setAttribute('aria-label','사진 크게 보기');});
  sync3d();
  mountMotionPlayer();
  if(!motionPlayer&&motionPlaying&&screen==='mission'&&stage===3&&step<2)startMotionFrame();
  if(screen==='map')mountVillage(flashed);
  if(data)[...app.querySelectorAll('[data-action]')].find(el=>Object.entries(data).every(([k,v])=>el.dataset[k]===v))?.focus({preventScroll:true});
  placeFeedback();
  save();
}
function nextMapActivity(){
 return STAGES.find(t=>!restoredPlaces(s).includes(t.id)&&isStageOpen(s,t.id))?.id||STAGES.find(t=>isStageOpen(s,t.id))?.id;
}
function showMapFailure(moduleFailed=false){
 mapFailed=true;mapModuleFailed=moduleFailed;
 map?.destroy();map=null;
 cancelMapWalk();
 const tip=document.querySelector('#travel-text');if(!tip)return;
 const id=nextMapActivity();
 document.querySelector('#map-recovery')?.remove();
 tip.insertAdjacentHTML('afterend',`<section id="map-recovery" class="map-status is-error" aria-label="지도 다시 열기"><span role="status">지도를 불러오지 못했어. 기록은 그대로야.</span>${btn('다시 불러오기','map-retry','secondary')}${id?btn(id===1?'관찰의 숲 시작하기':'다음 탐험 시작하기','map-direct','primary',`data-id="${id}"`):''}</section>`);
}
// The card appears as the villain starts to leave, after the farewell. While it is open #app is inert, which holds the map,
// the villains and the all-villains finale. The card-collection jingle is the all-villains celebration: the finale then skips its own
// victory jingle (onEncounterTone) and holds its song until the collection jingle has rung out ('map-finale' below).
// A card whose turn comes while a dialog (settings) is open waits for it to close; rewardCardDue() in the map's isBlocked keeps the finale behind it.
const COLLECTION_JINGLE_MS=2430;let collectionJingleAt=-Infinity;
bindRewardSound(name=>{if(name==='card-complete')collectionJingleAt=clock();playSound(s.soundEnabled,name);});
// Stage-open chime: the open places are compared with the last ones this page has seen, so a redraw, a reload or a revisit
// never repeats it and several places opening together ring once. It waits for a line or a dialog to finish (up to 6s), and the
// teacher's full unlock or preview opens everything without it.
const openStages=()=>STAGES.filter(t=>isStageOpen(s,t.id)).map(t=>t.id);
let knownOpen=openStages(),openChime=null;
function announceOpenedStages(){
 const now=openStages(),fresh=now.some(id=>!knownOpen.includes(id));knownOpen=now;
 if(!fresh||s.adminUnlocked||studentSnapshot||!globalThis.setTimeout)return;
 globalThis.clearTimeout?.(openChime);let waited=0;
 const ring=()=>{
  openChime=null;if(screen!=='map'||document.hidden)return;
  if((musicDucked()||dialog.open||app.inert===true)&&waited<6000){waited+=250;openChime=setTimeout(ring,250);return;}
  playSound(s.soundEnabled,'unlock');setTimeout(()=>{if(screen==='map')playSound(s.soundEnabled,'unlock-sparkle');},120);
 };
 openChime=setTimeout(ring,600);
}
installPopupVoice({enabled:voiceOn,volume:voiceVolume,duck:()=>duckMusic('popup')});
function awardCards(won,delay){
 for(const index of won)awardRewardCard(index,()=>s.mapEncounters,()=>screen==='map',delay,()=>!!document.querySelector('dialog[open]'));
}
function mountVillage(flashed){
 const revision=mapRender;
 const current=()=>screen==='map'&&!mapFailed&&mapRender===revision;
 const start=()=>{
  if(!current())return;
  map=villageFactory(document.querySelector('#trail-world'),{position:s.mapPosition,completed:restoredPlaces(s),flash:flashed,overview:mapOverview,pan:mapPan,encounterProgress:s.mapEncounters,encounterPreview:!!studentSnapshot,onEncounterSave:(next,delay)=>{const won=newRewardCards(s.mapEncounters,next);s.mapEncounters={...s.mapEncounters,...next};save();awardCards(won,delay);},onEncounterTone:(kind,hits)=>{if(kind==='victory'&&collectionJingleAt>-Infinity)return;const name=encounterSound(kind,hits);if(kind==='victory')silence();if(name)playSound(s.soundEnabled,name);},isBlocked:()=>dialog.open||questOpen||app.inert===true||rewardCardDue(),onWalk:cancelMapWalk,onInteract(id){if(id==='gallery')go('gallery');else selectMap(Number(id));},onError(){if(current())showMapFailure();},onTalk:talk,onStep:()=>playSound(s.soundEnabled,'step'),onArrive(id){
    if(!current()||selectedStage!==id)return;
    arrived=true;s.mapPosition=String(id);
    document.querySelector('#quest-panel').innerHTML=questPanel(s,view());document.querySelector('#travel-text').textContent=`모리: ${STAGES[id-1].name}에 도착했어. 함께 탐험하자!`;
    if(autoEnter&&isStageOpen(s,id)){autoEnter=false;save();enter(id);return;}save();
  }});
  if(s.soundEnabled)preloadSounds([...STAGE_OPEN_SOUNDS,'step',...(Object.values(s.mapEncounters??{}).filter(hits=>hits>=3).length<5?[...ENCOUNTER_SOUNDS,...REWARD_SOUNDS]:[])]);
  announceOpenedStages();
  if(autoEnter&&isStageOpen(s,selectedStage))map.move(selectedStage);
 };
 if(villageFactory){start();return;}
 let timeout;
 villageImport??=import('./village.js').then(m=>villageFactory=m.createVillage);
 Promise.race([villageImport,new Promise((_,reject)=>{timeout=setTimeout(()=>reject(new Error('Map timed out')),8000);})])
  .then(start,()=>{if(current())showMapFailure(true);}).finally(()=>clearTimeout(timeout));
}
// A wrong or blocked answer shows its reason beside the marked choice at once (progress chips and the checklist only keep their outline); Mori's bubble keeps the same words as extra help.
// With nothing to mark (an unfinished step), Mori's bubble opens by itself instead of waiting for a tap.
// A bubble that opened by itself sits between Mori and the next button; keep it short of that button (also after a rotation).
function fitBubble(){
  const p=app.querySelector?.('#main .auto>p'),next=app.querySelector?.('#main :is(.mission-footer,.commission-footer)>.primary');if(!p||!next)return;
  p.style.maxWidth='';const room=next.getBoundingClientRect().left-p.parentElement.getBoundingClientRect().right-24;if(room>160)p.style.maxWidth=room+'px';
}
function placeFeedback(){
  const main=app.querySelector?.('#main');if(!main||!feedback||feedback.good||(screen!=='mission'&&screen!=='commission'))return;
  const target=main.querySelector('.retry:not(.deck-chip):not(.design-checklist>li)');
  if(!target){main.querySelector('.guide-buddy,.commission-feedback')?.classList.add('open','auto');fitBubble();return;}
  const hidden=target.closest('[hidden]');if(hidden){const host=hidden.parentElement;host.querySelector(':scope>.panel-tabs')?.children[[...host.children].filter(c=>!c.matches('.panel-tabs')).indexOf(hidden)]?.click();}
  const note=document.createElement('p');note.className='retry-note';note.textContent=feedback.text;
  if(target.matches('textarea,input,select'))target.after(note);else if(target.matches('button'))target.parentElement.after(note);else target.append(note);
  note.scrollIntoView?.({block:'nearest'});
}
// The 3D viewer outlives re-renders: its canvas moves into the new host, so the camera stays where the learner left it.
function sync3d(){
  const host=app.querySelector?.('[data-3d]'),kind=host?.dataset['3d'];
  if(!host){viewer?.destroy();viewer=null;return;}
  // The life path is built for one animal: the frog path is never reused for the crab right after it.
  const key=kind==='linkrun'?kind+':'+host.dataset.animal:kind;
  if(viewer?.kind===kind&&viewer.key===key)viewer.attach(host,opts3d(kind));else{viewer?.destroy();viewer=mount3d(kind,host,opts3d(kind));viewer.key=key;}
}
function fail3d(){disable3d();viewer?.destroy();viewer=null;
  render();document.querySelector('#announcer').textContent='3D 화면을 열 수 없어서 그림 화면으로 바꿨어.';}
const tapAnchor=pt=>({getBoundingClientRect:()=>({left:pt.x,top:pt.y,width:0,height:0})});
function opts3d(kind){
  if(kind==='scanner'){const pair=OBSERVE_PAIRS[round()],id=pair.includes(s.activeAnimal)?s.activeAnimal:pair[0],list=OBSERVATIONS[id],idx=f=>list.flatMap((o,i)=>f(o)?[i]:[]);
    return {animal:id,parts:list.map(o=>o.label),found:idx(o=>s.observed.includes(o.id)),pinned:idx(o=>pinned.has(o.id)),focus:focusIndex,onFail:fail3d,
      onPick(i){focusIndex=i;pinned.add(list[i].id);pendingRelooks.delete(list[i].id);feedback=null;playSound(s.soundEnabled);render();document.querySelector('#announcer').textContent=`${list[i].label}에 관찰핀을 꽂았어.`;},
      onMiss(hint,pt){playSound(s.soundEnabled,'wrong');toast(hint,tapAnchor(pt));}};}
  if(kind==='dome'){const list=DISCOVERIES.slice(step*3,step*3+3);
    return {zones:[...Object.keys(HABITATS),...Object.keys(DOME_ZONES)],names:Object.fromEntries([...Object.entries(HABITATS),...Object.entries(DOME_ZONES)].map(([id,h])=>[id,h.name])),active:DOME_ZONES[activeHabitat]?activeHabitat:(list.find(d=>d.habitat===activeHabitat)||list[0]).habitat,onFail:fail3d,
      extras:Object.entries(DOME_ZONES).map(([zone,z])=>({id:zone,animal:z.animal,habitat:zone,name:z.animalName,found:looked.has(zone)})),
      onLook(zone){if(!DOME_ZONES[zone])return;stopMotion();looked.add(zone);activeHabitat=zone;feedback=null;playSound(s.soundEnabled);render();document.querySelector('#announcer').textContent=domeCaption(s,DOME_ZONES[zone]);},
      targets:list.map(d=>({id:d.id,animal:d.animal,habitat:d.habitat,name:ANIMALS[d.animal].name,found:s.discovered.includes(d.id)})),
      onFind(id){const d=DISCOVERIES.find(x=>x.id===id);if(!d)return;stopMotion();activeHabitat=d.habitat;playSound(s.soundEnabled,s.discovered.includes(id)?undefined:'correct');act('discover',{dataset:{id}});document.querySelector('#announcer').textContent=`${withParticle(ANIMALS[d.animal].name)} 찾았어! 움직임을 살펴봐.`;}};}
  // Screen 07 in 3D (item 3, 2026-12-25): the part held moves the animal; crossing fills the record.
  if(kind==='linkrun'){const id=linkAnimal(step);
    return {animal:id,part:s.links[id]?.body||'',done:linkDone(id,s.links[id]),onFail:fail3d,
      onStuck(){if(screen==='mission'&&stage===3){lockChoices('link',['link-look'],['video'],dropPart);say(stuckReason(id,s.links[id]?.body),false,['link:body']);focusLook();}},
      onEnd(){if(screen==='mission'&&stage===3)crossLink(id);}};}
  if(kind==='relay'&&relay){const run=relay;if(s.soundEnabled)preloadSounds(['jump']);
    return {section:run.section,animal:run.animal,phase:run.phase,token:run.token,onFail:fail3d,
      onPiece(){playSound(s.soundEnabled,'star');},
      onJump(){playSound(s.soundEnabled,'jump');},
      onFall(count){if(relay!==run)return;playSound(s.soundEnabled,'wrong');if(count>=3&&!run.hint){run.hint=true;render();}},
      onEnd(){if(relay===run&&run.phase==='run')crossRelaySection(run);}};}
  return {onFail:fail3d};
}
// One place crossed with the chosen animal: saved through the relay rule, then the next place (or the finish).
function crossRelaySection(run){
  const section=RELAY_SECTIONS[run.section],result=relayCross(s,section.id,run.animal);if(!result.ok)return;
  run.used[section.id]=run.animal;run.hint=false;run.note='';run.wrong='';
  const last=run.section===RELAY_SECTIONS.length-1;if(last)run.phase='done';else{run.section++;run.phase='pick';run.animal='';}
  playSound(s.soundEnabled,last?'fanfare':'stamp');render();document.querySelector('#announcer').textContent=last?`${RELAY_TITLE}를 끝까지 해냈어!`:`${section.title}을 지났어. 다음 길을 지나갈 동물을 골라 줘.`;
}
// Optional tilt (screen 06): iOS asks permission inside the tap; no permission or no sensor leaves drag only.
function toggleTilt(el){
  if(tilt){tilt=false;viewer?.call('tilt',false);render();return;}
  const off=text=>{tilt=false;viewer?.call('tilt',false);render();toast(text,el);};
  const ask=window.DeviceOrientationEvent?.requestPermission;
  Promise.resolve(ask?ask.call(DeviceOrientationEvent):'granted').then(r=>{
    if(r!=='granted')return off('기울이기를 허락하지 않았어. 손가락으로 밀어서 둘러보면 돼.');
    tilt=true;viewer?.call('tilt',true,()=>off('이 기기는 기울이기를 쓸 수 없어. 손가락으로 밀어서 둘러보면 돼.'));render();
  }).catch(()=>off('기울이기를 쓸 수 없어. 손가락으로 밀어서 둘러보면 돼.'));
}
// FLIP: cards glide from their old group to the new one, so a changed criterion visibly regroups the same animals.
function groupRects(){return new Map([...document.querySelectorAll('.group-animal[data-id]')].map(el=>[el.dataset.id,el.getBoundingClientRect()]));}
function flipGroups(before){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  document.querySelectorAll('.group-animal[data-id]').forEach(el=>{const a=before.get(el.dataset.id),b=el.getBoundingClientRect();if(!a)return;const dx=a.left-b.left,dy=a.top-b.top;if(Math.abs(dx)+Math.abs(dy)<2)return;const moved=el.classList.contains('moved');
    el.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:`translate(${dx/2}px,${dy/2-(moved?46:0)}px) scale(${moved?1.15:1})`,offset:.5},{transform:'none'}],{duration:moved?950:600,delay:moved?200:0,easing:'cubic-bezier(.3,.7,.2,1)',fill:'backwards'});});
}
function go(where){repairingWorkshop=false;cancelCompletion();if(dialog.open)dialog.close();requestCard=null;caseHint=false;labSummary=false;autoEnter=false;picked=null;stopMotion();screen=where;if(where==='map'){mapOverview=restoredPlaces(s).length===STAGES.length;questOpen=false;mapPan=false;}feedback=null;report=null;sketchHands.clear();render();document.querySelector('#announcer').textContent='';document.querySelector('#main')?.classList?.add('screen-enter');document.querySelector('#main')?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});}
// One sound per placement: a rejected card already plays 'wrong' through say(), so 'drop' is only for accepted ones.
let retried=false;
function dropCard(action,dataset){picked=null;retried=false;act(action,{dataset});if(!retried)playSound(s.soundEnabled,'drop');}
function say(text,good=false,wrong=[]){if(!good){retried=true;playSound(s.soundEnabled,'wrong');}feedback={text,good,wrong};render();document.querySelector('#announcer').textContent=text;}
// 2026-12-26 (pass block): a wrong pick locks that question until the evidence the hint names is looked at again
// (choice-lock.js). Nothing is saved or counted, and a first-try answer never meets the lock.
const lockScope=()=>`${screen}:${stage}-${step}`;
const lockedKind=()=>choiceLock?.scope===lockScope()&&choiceLock.lock.locked?choiceLock.kind:'';
function lockChoices(kind,look,keys,clear){if(lockedKind()===kind)return;choiceLock={kind,clear,scope:lockScope(),lock:createChoiceLock({pick:[kind],look,all:keys})};choiceLock.lock.press(kind,{missed:true});}
// Opening the lock takes the wrong pick (and its hint) away: a pick left in place would be judged again or look accepted.
function lookAgain(action,key){const r=lockedKind()?choiceLock.lock.press(action,{key}):'pass';if(r!=='look'&&r!=='open')return;if(r==='open'){choiceLock.clear?.();feedback=null;save();}render();if(r==='open')document.querySelector('#announcer').textContent='다시 봤어. 이제 다시 골라 봐.';}
// What a visit remembers but does not save (the lock, the last wrong pick, pins, hints already given) belongs to one record: it goes when the record is erased or swapped, as on a reload.
function forgetVisit(){choiceLock=linkTry=cast=swimTest=relay=null;relayConclusion='';compareFocus={};for(const k in compareMisses)delete compareMisses[k];for(const seen of [pinned,looked,heardBroadcasts,pendingRelooks])seen.clear();}
const dropPart=()=>{s.links[linkAnimal(step)].body='';linkTry=null;};
// On a low screen the activity scrolls, so the button to press is brought into view. The 3D path does not scroll: moving it would push its cards out.
const focusLook=()=>{const b=document.querySelector('.look-btn');b?.focus?.({preventScroll:true});if(!b?.closest?.('.link-run'))b?.scrollIntoView?.({block:'nearest'});};
function resetNpcDialogue(){if(!clearNpcVoice)return;clearNpcVoice();clearNpcVoice=null;dialog.classList.remove('npc-scene-dialog');}
function modal(title,content,{showClose=true}={}){if(screen==='map'){map?.stop?.();cancelMapWalk();}unmountBroadcast?.stop?.();cancelCompletion();clearActivityProgress();resetNpcDialogue();conceptPlayer?.destroy();conceptPlayer=null;stopMotion();map?.pause?.();if(!dialog.open&&screen==='home'&&browserDepth===0&&pageHistory){browserDepth=1;pageHistory.pushState({...pageHistory.state,appDepth:1},'');}// on home a window gets its own entry, so back closes it before leaving
  dialog.innerHTML=`<header class="dialog-heading"><h2 id="dialog-title">${title}</h2>${showClose?btn(icon('close'),'close-dialog','icon-btn quiet','aria-label="닫기"'):''}</header>${content}`;if(!dialog.open)dialog.showModal();dialog.querySelector?.('[autofocus]')?.focus();}
function start(){
  const where=expeditionResume(s);
  if(where==='mission'){enter(s.stage);return;}
  if(where==='map'){go('map');return;}
  openStory('intro');
}
function storyFullscreen(){
  if(document.fullscreenElement===app){document.exitFullscreen?.()?.catch(()=>{});return;}
  app.requestFullscreen?.()?.catch(()=>{/* The viewport-sized player remains usable when browser fullscreen is unavailable. */});
}
function openStory(kind){dialog.close();silence();go(kind);if(!document.fullscreenElement)storyFullscreen();}
function finishStory(){
  if(!['intro','outro'].includes(screen))return;
  const target=screen==='intro'?'map':'gallery';
  if(screen==='intro')s.introSeen=true;
  if(document.fullscreenElement===app)document.exitFullscreen?.()?.catch(()=>{});
  go(target);
}
// Keep the map tip and campaign actions; present the resident in the native dialogue.
function talk(npc,text,marker,{automatic=false,onEnd}={}){
  if(dialog.open)return;
  const restored=restoredPlaces(s),id=Number(npc.near),mori=npc.id==='mori',completed=restored.includes(id);
  const next=STAGES.find(t=>!restored.includes(t.id)&&isStageOpen(s,t.id));
  const line=text||(next?`다음은 ${withParticle(next.name,'이야/야')}. 복구하면 ${withParticle(next.reward,'을/를')} 받아! 건물이나 길을 누르면 같이 걸어갈게.`:'다섯 기록을 모두 되찾았어. 캠프로 돌아가자!');
  const tip=document.querySelector('#travel-text');if(tip)tip.textContent=`${npc.name}: ${line}`;
  const finalLine=!mori&&restored.length===STAGES.length?line:'';
  const letter=!automatic&&!mori&&campaignOpen(s,id,0)?id:null;
  const spoken=finalLine?npc.after:line;
  stopMotion();map?.pause?.();dialog.classList.add('npc-scene-dialog');
  dialog.innerHTML=npcDialogue(npc,spoken,{mori,completed,finalLine,letter,compact:automatic});
  dialog.showModal();
  dialog.querySelector('.npc-scene-next')?.focus({preventScroll:true});
  marker?.classList.add('is-speaking-npc');
  const stopVoice=mountNpcVoice(dialog,npc,completed,{compact:automatic,onEnd,onPlaying:duration=>{
    if(automatic&&completionRoute&&Number.isFinite(duration)){
      globalThis.clearTimeout?.(completionTimer);
      completionTimer=globalThis.setTimeout?.(finishCompletion,duration*1000+750)??null;
    }
  },enabled:voiceOn,volume:voiceVolume,duck:()=>duckMusic('npc')});
  clearNpcVoice=()=>{stopVoice();marker?.classList.remove('is-speaking-npc');};
}
// 3D screens start downloading while Haru walks to the door, so the scanner and dome open sooner.
function warmStage(id){const r=Math.floor((s.step[id]||0)/2);
  if(id===1){const pair=OBSERVE_PAIRS[r]||[],first=pair.includes(s.activeAnimal)?s.activeAnimal:pair[0];if(SCAN_3D.includes(first))warm3d('scanner',[first]);}
  if(id===3&&(s.step[id]||0)%2===0){
    const list=DISCOVERIES.slice(r*3,r*3+3),first=list.find(d=>s.inquiry.motion[d.animal]===undefined)||list[0];
    if(first)warm3d('dome',[first.animal]);
  }}
function cancelMapWalk(){
  autoEnter=false;arrived=false;
  const tip=document.querySelector('#travel-text');if(tip)tip.textContent=mapTip(s);
  const next=document.querySelector('.map-next > .primary');if(next){next.disabled=false;next.removeAttribute?.('aria-busy');}
}
function selectMap(id){
  if(screen==='map'&&mapOverview&&Number.isInteger(id)&&STAGES[id-1]){mapOverview=false;render();}
  if(!Number.isInteger(id)||!STAGES[id-1]||screen!=='map')return;
  if(mapFailed&&isStageOpen(s,id)){enter(id);return;}
  map?.stop?.();cancelMapWalk();selectedStage=id;
  document.querySelectorAll('.map-marker[data-action="map-select"]').forEach(el=>{el.classList.toggle('current',Number(el.dataset.id)===id);el.setAttribute('aria-pressed',String(Number(el.dataset.id)===id));});
  document.querySelector('#quest-panel').innerHTML=questPanel(s,view());
  if(isStageOpen(s,id)){setQuestOpen(false);autoEnter=true;const next=document.querySelector('.map-next > .primary');if(next){next.disabled=true;next.setAttribute?.('aria-busy','true');}warmStage(id);document.querySelector('#travel-text').textContent=`모리: ${withParticle(STAGES[id-1].name,'으로/로')} 가는 중이야. 문 앞에 닿으면 들어가자!`;map?.move(id);}
  else{document.querySelector('#travel-text').textContent=mapTip(s);explainLocked(id);}
}
function explainLocked(id){
  const next=STAGES.find(t=>!restoredPlaces(s).includes(t.id)&&isStageOpen(s,t.id))||STAGES[id-2];
  modal('아직 들어갈 수 없어요 · '+STAGES[id-1].name,`<div class="map-lock-guide">${mori(2)}<div><h3>먼저 ${withParticle(next.name)} 복구해 줘!</h3><p>${next.id===1?'핵심 관찰과 비교 16개를 마치면 분류의 정원이 열려.':'탐구 활동과 주민의 부탁을 마치면 다음 장소가 열려.'}</p></div></div><div class="dialog-actions">${btn('지도 둘러보기','close-dialog','quiet')}${btn(withParticle(next.name,'으로/로')+' 가기','locked-next','primary',`data-id="${next.id}"`)}</div>`);
}
function setQuestOpen(open){questOpen=open;const page=document.querySelector('.map-page'),panel=document.querySelector('#quest-panel');page?.classList?.toggle('quest-open',open);if(panel)panel.inert=!open;document.querySelectorAll('[data-action="quest-toggle"]').forEach(el=>el.setAttribute('aria-expanded',String(open)));if(open){map?.stop?.();cancelMapWalk();map?.pause?.();panel?.querySelector?.('button')?.focus({preventScroll:true});}else map?.resume?.();document.querySelector('.map-scene')?.scrollTo?.({left:0,top:0});}
function enter(id,replay=false){
  if(!isStageOpen(s,id)){if(screen==='map'&&STAGES[id-1])explainLocked(id);return;}playSound(s.soundEnabled,'door');stage=id;step=s.step[id]??Math.min(STAGES[id-1].tasks.length-1,countStage(s,id));
  if(replay)step=0;
  if(step>0&&!s.activities.includes(`${id}-${step-1}`))step=Math.min(STAGES[id-1].tasks.length-1,countStage(s,id));
  selectedStage=id;activeHabitat='forest';zoom=false;focusIndex=0;focusForestObservation();clueIndex=0;sketching=false;if(stage===5&&step<2){const d=s.designs[0];if(!d.problem)d.problem='swim';}focusMotion();go('mission');if(stage!==5&&!s.activities.includes(`${stage}-${step}`)&&taskReady(s,stage,step))scheduleActivityProgress(stage===1?continueForest:stage===2?continueGarden:advance);
}
function reviewActivities(id){
  if(!isStageOpen(s,id))return;const t=STAGES[id-1];
  modal(t.name+' · 활동 선택',`<p>해 보고 싶은 활동을 골라. 보관한 관찰과 비교 기록은 그대로야.</p><div class="review-activities">${t.tasks.map((title,index)=>{
    if(id===5&&index===3)return '';
    const earned=s.activities.includes(`${id}-${id===5&&index===2?3:index}`),open=index===0||s.activities.includes(`${id}-${index-1}`);
    if(id===5&&index===1)return btn(`${earned?'✓ ':''}2. ${title}`,'concept-open','secondary',`data-id="${LAB_CONCEPT[s.designs[0].problem]||LAB_CONCEPT.swim}" ${earned?'':'disabled'}`);
    return btn(`${earned?'✓ ':''}${index+1}. ${title}`,'review-open','secondary',`data-id="${id}" data-value="${index}" ${open?'':'disabled'}`);
  }).join('')}</div>${s.completed.includes(id)?`<div class="dialog-actions">${btn('주민 의뢰 보기','commission-open','primary',`data-id="${id}" data-value="0"`)}</div>`:''}`);
}
function reviewOpen(id,index){
  if(!isStageOpen(s,id)||!STAGES[id-1]?.tasks[index]||(index>0&&!s.activities.includes(`${id}-${index-1}`)))return;
  dialog.close();stage=id;step=index;selectedStage=id;focusIndex=0;focusForestObservation();clueIndex=0;zoom=false;sketching=false;activeHabitat='forest';focusMotion();go('mission');
}
function advance(fromPond=false){
  if(screen!=='mission')return;
  if(firstSortHolds()){render();return;}
  stopMotion();
  // Validate before awarding either of the two stored activities. Do not
  // remount the canvas (and lose its undo stack) when an entry is missing.
  const studio=stage===5&&step>=2;
  if(studio){
    const next=studioIntroNext(s.studio);
    if(next!=='continue'){
      document.querySelector('#announcer').textContent=studioHint(s.studio);
      app.querySelector?.(next==='draw'?'[data-studio-surface]':'[data-studio-field="'+next+'"]')?.focus?.();
      return;
    }
    if(!claimTask(s,5,2).ok)return say('먼저 발명품을 시험해 봐.');
  }
  const result=claimTask(s,stage,studio?3:step);if(!result.ok){const m=isStageOpen(s,stage)?taskMistake(s,stage,step):null;if(stage===4&&step%2===0&&m?.wrong?.some(k=>k.startsWith('case:')))panelPages.set(panelKey('.case-activity'),m.wrong.includes('case:candidate')?0:1);return say(m?.text||taskHint(stage,step),false,m?.wrong);}
  let film=null;
  if(stage===5&&step===0){
    const d=s.designs[0];
    if(d.problem==='swim'){
      const key=swimKey(d);
      if(swimTest?.key!==key)swimTest={...swimTrial(d),key,prev:swimTest?.share??null,open:false,go:false};
      if(fromPond===true&&swimTest.open&&swimTest.crossed&&testDesign(d).passed){
        // Close the trial before mounting the editor, including on a replay.
        swimTest.open=false;swimTest.go=true;
      }else if(!swimTest.go){
        swimTest.open=true;feedback=null;picked=null;render();
        document.querySelector('#announcer').textContent='연못 물길 시험';return;
      }
    }
    const seen=claimTask(s,5,1);
    if(!seen.ok){repairingWorkshop=true;save();const m=taskMistake(s,5,1);say(m?.text||'설계를 다시 살펴봐.',false,m?.wrong);progressWorkshopDesign();return;}
    step=1;if(seen.fresh||fromPond===true)film=LAB_CONCEPT[s.designs[0].problem];
  }
  playSound(s.soundEnabled,true);
  if(studio||step===STAGES[stage-1].tasks.length-1){
    save();
    if(stage===1){completeStage(result.firstStage);return;}
    openCommission(stage);
    if(stage===5&&s.studioRecord)submitCommission();
    return;
  }
  const pairDone=stage===1&&step%2===1&&result.fresh?Math.floor(step/2):-1;
  labSummary=false;step++;s.step[stage]=step;focusIndex=0;focusForestObservation();clueIndex=0;feedback=null;
  report=null;repairingWorkshop=false;zoom=false;sketching=false;activeHabitat='forest';focusMotion();render();window.scrollTo({top:0,behavior:'instant'});document.querySelector('#main')?.focus({preventScroll:true});document.querySelector('#announcer').textContent='다음 탐구로 이어 가자!';
  if(pairDone>=0)pairReward(pairDone);
  // The film starts by itself: the tap that finished the design is the gesture that lets it play.
  if(film){save();openConcept(film,{afterMission:true,closeLabel:'건너뛰기 · 그림 그리기로'});}
}
// Pair discoveries use a brief notice, keeping the next animals immediately available.
function pairReward(r){
  const [a,b]=OBSERVE_PAIRS[r];
  if(typeof document.createElement!=='function')return;
  const notice=document.createElement('p');notice.className='forest-notice';notice.setAttribute('role','status');
  notice.textContent=`${ANIMALS[a].name}·${ANIMALS[b].name} 비교 완료! ${forestAnswerCount(s)}/${FOREST_TOTAL}${forestFirstTries(s).known?` · ★ ${forestFirstTries(s).first}`:''}`;
  document.querySelector('#main')?.append(notice);
  globalThis.setTimeout?.(()=>notice.remove(),1800);
}
function focusForestObservation(animal){
  if(stage!==1||step%2!==0)return;
  s.activeAnimal=animal||nextObservation(s,round())||OBSERVE_PAIRS[round()][0];
  focusIndex=OBSERVATIONS[s.activeAnimal].findIndex(o=>o.id===OBSERVE_REQUIRED[s.activeAnimal]);
}
function clearActivityProgress(){
  if(activityTimer!==null)globalThis.clearTimeout?.(activityTimer);
  activityTimer=null;
}
// First criterion (2026-12-22): shown once both answers of the first comparison are right. A learner who has not finished 1-1
// records it before the forest moves on; a save that already finished 1-1 is never held back.
const firstSortBeat=()=>screen==='mission'&&stage===1&&step===1&&taskReady(s,1,1);
const firstSortHolds=()=>firstSortBeat()&&!firstSortDone(s)&&!s.activities.includes('1-1');
function continueForest(){
  if(screen!=='mission'||stage!==1||dialog.open)return;
  feedback=null;
  if(step%2===0&&nextObservation(s,round())){focusForestObservation();render();}
  else if(step%2===1&&!compareDone(s,round()))render();
  else if(firstSortHolds())render();
  else advance();
  document.querySelector('#main')?.focus({preventScroll:true});
}
const activityRoute=()=>[screen,stage,step,commissionIndex,requestCard,activeHabitat].join(':');
function scheduleActivityProgress(next,{inDialog=false}={}){
  clearActivityProgress();
  const answeredRoute=activityRoute();
  // The picture path has to finish its last kick or step before advancing.
  const crossing=app.querySelector?.('.link-course-animal.go')&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  activityTimer=globalThis.setTimeout?.(()=>{
    activityTimer=null;
    if(activityRoute()===answeredRoute&&(!dialog.open||inDialog))next();
  },crossing?CROSS_MS+180:650)??null;
}
// Resume an interrupted transition after a dialog or a backgrounded tablet returns.
function resumeActivityProgress(){
  if(document.hidden)return;
  if(completionRoute){
    globalThis.clearTimeout?.(completionTimer);
    completionTimer=globalThis.setTimeout?.(finishCompletion,4500)??null;return;
  }
  if(dialog.open){
    return;
  }
  if(screen==='commission'){
    if(!requestParts(stage,commissionIndex).every(part=>campaignDone(s,stage,part)))progressRequest();
    return;
  }
  if(screen!=='mission'||s.activities.includes(`${stage}-${step}`))return;
  if(stage===1){
    if(!app.querySelector?.('.forest-extra[open]')&&(taskReady(s,stage,step)||step%2===0&&s.observed.includes(OBSERVE_REQUIRED[s.activeAnimal])))scheduleActivityProgress(continueForest);
  }else if(stage===3&&step<2){
    const current=DISCOVERIES.slice(step*3,step*3+3).find(d=>d.habitat===activeHabitat);
    if(current&&s.inquiry.motion[current.animal]!==undefined)scheduleActivityProgress(continueMotion);
  }else if(stage===5){
    // The workshop moves only on the learner's own button.
  }else if(taskReady(s,stage,step))scheduleActivityProgress(stage===2&&step===0?continueGarden:advance);
}
// Frog and crab paths: crossing with the right part fills 사는 곳 · 몸 · 움직이는 방법 at once.
function crossLink(id){if(partPower(id,s.links[id]?.body)!==1||linkDone(id,s.links[id]))return;s.links[id]=crossedLinks(id);playSound(s.soundEnabled,'correct');feedback=null;render();progressAnswer(true);}
function progressAnswer(showError=false){
  if(screen!=='mission')return;
  if(taskReady(s,stage,step)){scheduleActivityProgress(advance);return;}
  if(showError){const mistake=taskMistake(s,stage,step);if(mistake)say(mistake.text,false,mistake.wrong);}
}
function progressInvestigation(){
  if(s.cases[round()].candidate)progressAnswer(true);
}
function focusMotion(){
  if(stage!==3||step>=2)return;
  const animals=DISCOVERIES.slice(step*3,step*3+3);
  const next=animals.find(d=>s.inquiry.motion[d.animal]!==MOTION_KEY_FRAME)||animals[0];
  activeHabitat=next.habitat;
  if(!s.discovered.includes(next.id))s.discovered.push(next.id);
}
function continueMotion(){
  if(taskReady(s,stage,step)){advance();return;}
  focusMotion();motionPhase=0;feedback=null;render();
}
function cancelCompletion(){
  if(completionTimer!==null)globalThis.clearTimeout?.(completionTimer);
  completionTimer=null;completionRoute=null;
}
// The thank-you line ends on the reward screen ("복구 완료!"); its own button takes the learner to the restored map.
function finishCompletion(){
  if(!completionRoute||document.hidden||screen!=='reward'||stage!==completionRoute.stage)return;
  cancelCompletion();dialog.close();resetNpcDialogue();
  const next=app.querySelector?.('.reward-actions>.primary');next?.classList?.add('action-cue');next?.focus?.({preventScroll:true});
}
// The first time the fifth place is completed, the finale film plays straight away (no reward screen or button in between); it then leads to the gallery as before.
function completeStage(fresh=false,finale=false){
  if(finale&&stage===5&&restoredPlaces(s).length===5){pendingRestoration=null;openStory('outro');return;}
  if(fresh)pendingRestoration=stage;
  go('reward');
  // The workshop already showed its invention clip before drawing.
  const clip=[null,'rabbit','sort-criteria','habitat-life','duck'][stage];
  if(clip&&!s.adminUnlocked){
    const place=stage;
    openConcept(clip,{afterMission:true});
    dialog.addEventListener('close',function afterClip(){
      if(dialog.open){dialog.addEventListener('close',afterClip,{once:true});return;}
      if(screen==='reward'&&stage===place)thankResident();
    },{once:true});
    return;
  }
  thankResident();
}
function thankResident(){
  const c=COMMISSIONS[stage-1],npc={id:c.portrait,name:c.npc,near:String(stage),after:c.thanks};
  completionRoute={stage};
  if(dialog.open)dialog.close();
  talk(npc,c.thanks,null,{automatic:true,onEnd:finishCompletion});
  completionTimer=globalThis.setTimeout?.(finishCompletion,Math.max(4500,c.thanks.length*125))??null;
}
function continueGarden(){
  advance();
  if(screen==='mission'&&stage===2&&step===1){
    s.inquiry.verify[0].ran=true;
    panelPages.set(panelKey('.verify-steps'),1);
    render();
  }
}
function progressRequest(){
  if(screen!=='commission')return;
  const cards=requestCards(s,stage,requestParts(stage,commissionIndex)),card=cards[requestCard];
  if(!card)return;
  {const draft=requestDraft(s,stage,card.part);for(const row of card.rows)if(draft.answers[row.key])noteTry(s,`row:${stage}:${card.part}:${row.key}`,draft.answers[row.key]===row.answer);save();}
  if(!cardReady(s,stage,card)){
    const draft=requestDraft(s,stage,card.part);
    // 2026-12-26: the own-sort is judged once all four are in, and only the bin is named (one card at a time gave it away).
    if(card.kind==='own-sort'){if(card.rows.every(row=>draft.answers[row.key]))say(campaignHint(s,stage,card.part),false,ownSortBins(s,stage,card.part).map(b=>'zone:'+b));return;}
    const wrong=card.rows.find(row=>draft.answers[row.key]&&draft.answers[row.key]!==row.answer);
    if(wrong)say('한 번 더! '+wrong.hint,false,['row:'+wrong.key]);
    else if(card.rows.every(row=>draft.answers[row.key]))say(campaignHint(s,stage,card.part));
    return;
  }
  // A finished broadcast script is read aloud first; the next card opens when the broadcast ends (or the learner moves on).
  if(card.kind==='broadcast'&&!campaignDone(s,stage,card.part)&&!heardBroadcasts.has(broadcastKey(card))){
    feedback={good:true,text:'방송 원고가 완성됐어! ‘방송 들어보기’를 눌러 들어 봐. 다 들으면 다음으로 이어져.'};render();document.querySelector('#announcer').textContent=feedback.text;return;
  }
  scheduleActivityProgress(()=>{
    const next=cards.findIndex(item=>!cardReady(s,stage,item));
    if(next<0){awaitFinish();return;}
    requestCard=next;commissionIndex=cards[next].part;feedback=null;render();
  });
}
function previous(){repairingWorkshop=false;labSummary=false;stopMotion();if(step===0){go('map');return;}step-=stage===5&&step===2?2:1;focusForestObservation();report=null;zoom=false;sketching=false;feedback=null;render();window.scrollTo({top:0,behavior:'instant'});}
function back({skipStory=false}={}){labSummary=false;stopMotion();
  let route=navigation.back();while(route&&((skipStory&&['intro','outro'].includes(route.screen))||(route.screen==='mission'&&!isStageOpen(s,route.stage))||(route.screen==='reward'&&!restoredPlaces(s).includes(route.stage))||(route.screen==='commission'&&!campaignOpen(s,route.stage,route.commissionIndex))||(route.screen==='ending'&&restoredPlaces(s).length!==5)))route=navigation.back();
  if(!route)return false;screen=route.screen;if(route.stage)stage=route.stage;if(screen==='mission'){step=route.step;focusForestObservation();}if(screen==='commission'){commissionIndex=route.commissionIndex;requestCard=null;}feedback=null;report=null;render();window.scrollTo({top:0,behavior:'instant'});return true;
}
function settings(){modal('설정',settingsContent(s),{showClose:false});}
// Silent clip with DOM captions; the village music stops while it is open and returns when the dialog closes.
function openConcept(id,{broadcastEvidence=false,afterMission=false,closeLabel='건너뛰기'}={}){
  if(!afterMission&&!broadcastEvidence&&!replayUnlocked(s,id))return;
  const item=replayItem(id);
  const question=afterMission&&stage===1?'토끼는 어느 다리로 땅을 밀까?':afterMission&&stage===4?'오리의 생김새와 움직임을 연결해 봐':item.title;
  modal(question,conceptView(id,{closeLabel}));
  const host=dialog.querySelector?.('.concept-player');
  conceptPlayer=createConceptPlayer(host);syncMusic();
  if(afterMission){
    host?.querySelector?.('video')?.addEventListener('ended',()=>{if(dialog.open&&host.isConnected)dialog.close();},{once:true});
    conceptPlayer?.play();
  }
}
function togglePreview(){
  if(studentSnapshot){s=studentSnapshot;studentSnapshot=null;forgetVisit();stage=s.stage;step=s.step[stage]||0;selectedStage=STAGES.find(t=>!restoredPlaces(s).includes(t.id)&&isStageOpen(s,t.id))?.id||STAGES.at(-1).id;navigation.reset();dialog.close();go('map');}
  else{save();studentSnapshot=JSON.parse(JSON.stringify(s));s=JSON.parse(JSON.stringify(s));s.adminUnlocked=true;render();}
}
function notebook(){modal('우리 탐험대의 가방',notebookContent(s));}
function tool(id){const t=STAGES[id-1];if(!t||!restoredPlaces(s).includes(id))return;if(!s.toolUses.includes(String(id)))s.toolUses.push(String(id));save();modal(`${toolArt(t.id)} ${t.reward}`,id===1?lensTool('duck',2):toolContent(s,id));}
function lensTool(id,index){if(!Object.hasOwn(OBSERVATIONS,id))id='duck';const o=OBSERVATIONS[id][Math.max(0,Math.min(2,index))];return '<div class="inline-options">'+Object.keys(OBSERVATIONS).map(a=>btn(ANIMALS[a].name,'lens-animal',a===id?'selected':'quiet','data-id="'+a+'"')).join('')+'</div><div class="detail-crop tool-crop" style="--focus-x:'+o.x+';--focus-y:'+o.y+'">'+art(id)+'</div><p>'+o.text+'</p><div class="inline-options">'+OBSERVATIONS[id].map((o,i)=>btn(o.label,'lens-part','quiet','data-id="'+id+'" data-value="'+i+'"')).join('')+'</div>';}
function moveLens(e,surface){const label=document.querySelector('.lens-notes h2'),caption=document.querySelector('.lens-notes>p'),record=document.querySelector('.lens-notes [data-action=observe]');if(label)label.textContent='자유롭게 확대 중';if(caption)caption.textContent='관찰할 부분에서 손을 떼어 줘.';if(record)record.disabled=true;const box=surface.getBoundingClientRect(),x=Math.max(0,Math.min(100,(e.clientX-box.left)/box.width*100)),y=Math.max(0,Math.min(100,(e.clientY-box.top)/box.height*100));for(const el of [surface,document.querySelector('#lens-detail')]){if(el){el.style.setProperty('--focus-x',x);el.style.setProperty('--focus-y',y);}}}
function stopMotionFrame(){if(motionRAF!==null){window.cancelAnimationFrame(motionRAF);motionRAF=null;}}
function mountMotionPlayer(){
 const host=document.querySelector('.motion-observer');
 motionPlayer=createMotionPlayer(host,{phase:motionPhase,playing:motionPlaying,slow:motionSlow,
  onUpdate(state){motionPhase=state.phase;motionPlaying=state.playing;paintMotion();},
  onError(){failedMotionVideos.add(host.dataset.motion);motionPlaying=false;motionPhase=0;render();document.querySelector('#announcer').textContent=MOTIONS[host.dataset.motion]?.optional?'영상을 불러오지 못했어. 다시 불러오기 버튼을 눌러 봐.':'영상을 열 수 없어 움직임 설명 그림으로 바꿨어. 그림으로 관찰하거나 영상을 다시 불러와 사진을 찍어 봐.';}
 });
 paintMotion();
}
// Auto-run (learner helper): presses the hands-on controls in order — the specimen parts, dome find · video · photo,
// flashlight clues, lab trials — and stops (or, in stage 1, waits) before any question. What it does is saved as the learner's own record.
const later=(fn,ms)=>typeof setTimeout==='function'?setTimeout(fn,ms):null,cancelLater=id=>{if(id!=null&&typeof clearTimeout==='function')clearTimeout(id);};
function syncAutoButton(){const b=document.querySelector('[data-action="auto-run"]');if(!b)return;b.setAttribute('aria-pressed',String(!!autoRun));b.classList.toggle('selected',!!autoRun);b.innerHTML=icon(autoRun?'pause':'play')+'<span>'+(autoRun?'직접 해보기':'자동 진행')+'</span>';}
function stopAuto(text){if(!autoRun)return;cancelLater(autoRun.timer);autoRun=null;if(text){feedback={good:true,text};render();document.querySelector('#announcer').textContent=text;}else syncAutoButton();}
// The next hands-on press as [action, dataset, wait ms], or a sentence telling the learner what is theirs to do.
function autoNext(a){
  // The helper only focuses required observations. Answers always come from the learner.
  if(stage===1&&step%2===0){
    const animal=nextObservation(s,round());
    if(!animal)return '두 동물의 핵심 특징을 기록했어. 비교로 이어 가자.';
    const index=OBSERVATIONS[animal].findIndex(o=>o.id===OBSERVE_REQUIRED[animal]);
    if(s.activeAnimal!==animal||focusIndex!==index)return ['inspect',{id:animal,value:String(index)},1200];
    if(!a.waiting){a.waiting=true;document.querySelector('#announcer').textContent='핵심 특징을 보고 맞는 설명을 골라 줘.';}
    return [null,null,600];}
  if(stage===3&&step<2){const d=DISCOVERIES.slice(step*3,step*3+3).find(x=>s.inquiry.motion[x.animal]===undefined);
    if(!d)return '세 마리 사진을 기록했어. 다음 활동으로 이어져.';
    if(activeHabitat!==d.habitat)return ['habitat',{id:d.habitat},1200];
    if(!s.discovered.includes(d.id))return ['discover',{id:d.id},1600];
    if(!s.inquiry.motionPredictions[d.animal]&&s.inquiry.motion[d.animal]===undefined){if(!a.waiting){a.waiting=true;document.querySelector('#announcer').textContent='어느 부분으로 움직일지 예상을 골라 줘.';}return [null,null,600];}
    if(!motionPlayer)return ['motion-capture',{id:d.animal},1600];
    if(!motionPlaying&&!motionPlayer.viewed)return ['motion-play',{},2400];
    if(!(motionPlayer.ready&&motionPlayer.viewed))return [null,null,600];
    return ['motion-capture',{id:d.animal},1800];}
  if(stage===4&&step%2===0){const c=CASES[round()],cs=s.cases[round()],index=c.clues.findIndex(k=>!cs.opened.includes(k.id));
    if(index<0){if(dialog.open)dialog.close();return '단서를 모두 찾았어. 어떤 동물인지는 네가 추리해 봐.';}
    if(a.clue!==index){a.clue=index;document.querySelector(`.flashlight-hotspot[data-value="${index}"]`)?.focus({preventScroll:true});return [null,null,1000];}
    if(!dialog.open)return ['flashlight-clue',{value:String(index)},1500];
    return ['flashlight-collect',{value:String(index)},900];}
  return '';
}
function autoTick(){const a=autoRun;if(!a)return;if(screen!=='mission'||stage!==a.stage||step!==a.step){autoRun=null;cancelLater(a.timer);return;}
  const next=autoNext(a);if(typeof next==='string')return stopAuto(next);const [action,data,wait]=next;
  if(action)act(action,{dataset:data,setAttribute(){},getAttribute(){return null;}});if(autoRun===a)a.timer=later(autoTick,wait);}
function stopMotion(reset=true){stopMotionFrame();motionPlayer?.pause();motionPlaying=false;motionTime=0;if(reset){motionPhase=0;motionPlayer?.seek(0);}paintMotion();}
// Keep the decoded frame and fullscreen session during the photo confirmation.
function showMotionPhoto(id,photo){
 const host=app.querySelector('.motion-observer');
 const list=DISCOVERIES.slice(step*3,step*3+3),remaining=list.filter(d=>s.inquiry.motion[d.animal]===undefined),d=list.find(d=>d.animal===id),extra=DOME_ZONES[activeHabitat];
 const next=remaining[0],note=host.querySelector('[data-motion-ready]'),capture=host.querySelector('.motion-photo-capture');
 if(next)note.dataset.next=ANIMALS[next.animal].name;else delete note.dataset.next;
 note.toggleAttribute('data-all-done',!remaining.length);
 capture.setAttribute('aria-label','다시 찍기');capture.querySelector('span').textContent='다시 찍기';
 host.classList.add('motion-complete');host.querySelector('.motion-photo-result,.motion-legacy-record')?.remove();
 host.insertAdjacentHTML('beforeend',motionPhotoResult(id,photo));
 const checklist=app.querySelector('.motion-checklist');
 if(d&&checklist){
  checklist.querySelector('b').textContent='이번 활동 · '+(3-remaining.length)+'/3마리 기록';
  checklist.querySelector('[data-id="'+d.habitat+'"]').textContent='✓ '+ANIMALS[id].name;
  const footer=app.querySelector('.mission-footer [data-action="advance"]');
  if(footer){footer.innerHTML=(remaining.length?'기록 확인 · '+(3-remaining.length)+'/3':'세 마리 완료 · 다음으로')+' '+icon('arrow');footer.classList.toggle('action-cue',!remaining.length);}
 }
 const caption=app.querySelector('.habitat-caption p');
 if(caption&&(d||extra))caption.textContent=d?discoveryCaption(s,d):domeCaption(s,extra);
 paintMotion();
}
function paintMotion(){
 const host=document.querySelector('.motion-observer');if(!host)return;const id=host.dataset.motion;if(!Object.hasOwn(MOTIONS,id))return;
 const frame=motionPlayer?videoFrameAt(id,motionPhase):frameAt(motionPhase),svg=host.querySelector('.motion-model');if(svg)svg.outerHTML=motionDiagram(id,motionPhase);
 const caption=host.querySelector('.motion-caption');if(caption)caption.textContent=motionCaption(id,frame,motionPlayer?.viewed||motionOpen(s,id));
 const play=host.querySelector('.motion-control-play');if(play){const label=play.querySelector('[data-play-label]'),glyph=play.querySelector('[data-motion-play-icon]');if(label&&label.textContent!==(motionPlaying?'일시정지':'재생'))label.textContent=motionPlaying?'일시정지':'재생';const text=motionPlaying?'일시정지':'재생';if(play.getAttribute('aria-label')!==text){if(glyph)glyph.innerHTML=icon(motionPlaying?'pause':'play');play.setAttribute('aria-label',text);}}
 const overlay=host.querySelector('.motion-start-button');if(overlay)overlay.hidden=motionPlaying;host.querySelector('.motion-player')?.classList.toggle('is-playing',motionPlaying);
 const slow=host.querySelector('[data-action="motion-slow"]');if(slow)slow.textContent=motionSlow?'보통 속도':'느리게';
 const slider=host.querySelector('#motion-phase');if(slider)slider.value=motionPhase;
 // Actual decoded video pixels, after playback, are required for a photo.
 if(motionPlayer){const ready=motionPlayer.ready&&motionPlayer.viewed,capture=host.querySelector('[data-action="motion-capture"]'),note=host.querySelector('[data-motion-ready]');if(capture)capture.disabled=!ready;if(note){const text=motionGuide({viewed:motionPlayer.viewed,ready,playing:motionPlaying,loading:motionPlayer.loading,done:s.inquiry.motion[id]!==undefined,next:note.dataset.next,allDone:note.hasAttribute('data-all-done'),extra:note.hasAttribute('data-extra')});if(note.textContent!==text)note.textContent=text;note.classList.toggle('ready',ready);}}
 const full=host.querySelector('[data-action="motion-fullscreen"]');if(full){const expanded=document.fullscreenElement===host.querySelector('.motion-player');const label=expanded?'동영상 전체화면 닫기':'동영상 전체화면 보기';if(full.getAttribute('aria-label')!==label){full.setAttribute('aria-label',label);full.setAttribute('title',expanded?'전체화면 닫기 (Esc)':'전체화면 보기');full.querySelector('[data-motion-fullscreen-icon]').innerHTML=icon(expanded?'shrink':'expand');}}
 const video=host.querySelector('video.motion-video'),format=t=>'0:'+String(Math.floor(Number(t)||0)).padStart(2,'0'),current=host.querySelector('[data-motion-current]'),duration=host.querySelector('[data-motion-duration]');if(current)current.textContent=format(video?.currentTime);if(duration)duration.textContent=format(video?.duration||5);
}
function startMotionFrame(){if(typeof window.requestAnimationFrame!=='function')return;motionRAF=window.requestAnimationFrame(time=>{if(!motionPlaying||screen!=='mission'||stage!==3)return;const delta=motionTime?time-motionTime:0;motionTime=time;const old=frameAt(motionPhase);motionPhase=(motionPhase+delta/(motionSlow?100:40))%101;const slider=document.querySelector('#motion-phase');if(slider)slider.value=motionPhase;if(frameAt(motionPhase)!==old)paintMotion();startMotionFrame();});}
function download(){
  modal('나의 탐험 일기',researchDiaryView(s)+'<div class="dialog-actions">'+btn('노트 덮기','close-dialog','primary')+'</div>');
}
// Only says why saving stopped; backup and restore were removed from the app (2026-10-26).
function storageHelp(){modal('기록 저장 안내',`<p role="status">${esc(storageMessage(recordStore.status)||'기록은 현재 브라우저에 자동 저장돼.')}</p><div class="dialog-actions">${btn('닫기','close-dialog','secondary')}</div>`);}
function openCommission(id,index=0){
  if(!isStageOpen(s,id)||!campaignOpen(s,id,index))return;stage=id;commissionIndex=index;evidenceOpen=false;go('commission');if(!requestParts(stage,index).every(part=>campaignDone(s,stage,part))&&cardReady(s,stage,requestCards(s,stage,requestParts(stage,index))[requestCard]))progressRequest();
}
function requestCommission(id,index=0){
  if(!isStageOpen(s,id)||!campaignOpen(s,id,index))return;
  if(index===2||(campaignDone(s,id,0)&&campaignDone(s,id,1))){openCommission(id,index);return;}
  modal('편지가 도착했어!',commissionLetter(s,id));
  playSound(s.soundEnabled,'star');
  document.querySelector('#announcer').textContent=`${COMMISSIONS[id-1].npc}에게서 편지가 도착했어.`;
}
// Every card is right: the reply waits for the learner's own tap on the glowing finish button.
function awaitFinish(){
  const label=commissionIndex===2?'도전 완료하기':'부탁 완료하기';
  const tally=requestCards(s,stage,requestParts(stage,commissionIndex)).map(c=>rowFirstTries(s,stage,c)).reduce((a,b)=>({first:a.first+b.first,total:a.total+b.total}),{first:0,total:0});
  feedback={good:true,text:`카드를 모두 채웠어! 한 번에 고른 칸 ${tally.first}/${tally.total}개. ‘${label}’를 눌러 마무리해.`};render();
  document.querySelector('#announcer').textContent=feedback.text;
  app.querySelector?.('.commission-footer .commission-finish')?.focus?.({preventScroll:true});
}
// Jump to the card that holds the first blank (or else wrong) answer and mark that row.
function showGap(){const parts=requestParts(stage,commissionIndex),gap=requestGap(s,stage,parts);picked=null;if(!gap)return say(campaignHint(s,stage,commissionIndex));
  const cards=requestCards(s,stage,parts),k=cards.findIndex(c=>c.part===gap.index&&(c.kind==='own-sort'||c.kind==='retest'||c.rows.some(r=>r.key===gap.key)));
  if(commissionIndex<2)commissionIndex=gap.index;if(k>=0)requestCard=k;say(gap.text,false,gap.key?['row:'+gap.key]:(gap.zones||[]).map(b=>'zone:'+b));}
// The last challenge is part of every place: the two requests lead straight into it, and the reward waits until it is done.
const challengeLeft=()=>stage!==2&&campaignOpen(s,stage,2)&&!campaignDone(s,stage,2);
function toChallenge(){openCommission(stage,2);say('부탁을 해결했어! 이제 마지막 도전으로 이 장소를 완성하자.',true);}
function requestFinished(){
  const c=COMMISSIONS[stage-1];toChallenge();
  modal('부탁 완료!',`<section class="request-finished"><span class="request-finished-stamp">${icon('check')} 답장 완료</span><p><b>${esc(c.npc)}</b>에게 답장을 보냈어. ${esc(c.exhibit)} 기록이 전시관에 올라갔어.</p><p class="request-finished-next">이제 마지막 도전 <b>${esc(c.challenge.title)}</b>만 남았어.</p></section><div class="dialog-actions">${btn('마지막 도전 시작 '+icon('arrow'),'close-dialog','primary','autofocus')}</div>`);
}
function submitCommission(){
  if(screen!=='commission')return;
  if(commissionIndex<2){
    const result=claimRequest(s,stage);
    if(!result.ok)return showGap();
    if(result.fresh&&result.restored)pendingRestoration=stage;save();
    playSound(s.soundEnabled,result.fresh?'stamp':'correct');if(challengeLeft())return requestFinished();completeStage(false,result.fresh);return;
  }
  const result=claimCommission(s,stage,commissionIndex);
  if(!result.ok)return showGap();
  save();
  playSound(s.soundEnabled,result.fresh?'stamp':'correct');
  if(commissionIndex===1&&challengeLeft())return requestFinished();
  if(commissionIndex>=1){completeStage(false,result.fresh);return;}
  say(commissionIndex===2?'도전 도장을 받았어! 네 전시관에도 남겨 뒀어.':'첫 기록을 받았어! 이제 다른 상황에도 적용해 보자.',true);
}
// Flips the observation notebook in place so the page-turn animation is not lost to a re-render.
function turnNotePage(book,index,animate=true){if(!book)return;const pages=[...book.querySelectorAll('.note-page')];if(!pages[index]||pages[index].classList.contains('on'))return;
  pages.forEach((p,i)=>{p.classList.toggle('on',i===index);p.hidden=i!==index;});if(animate){pages[index].classList.remove('turning');void pages[index].offsetWidth;pages[index].classList.add('turning');}
  book.querySelectorAll('.note-tabs .btn').forEach((b,i)=>{b.classList.toggle('on',i===index);b.setAttribute('aria-pressed',String(i===index));})}
function act(action,el){const id=el.dataset.id,value=el.dataset.value,key=el.dataset.key;
  if(screen==='commission'&&el.dataset.commissionIndex!==undefined){
    const part=Number(el.dataset.commissionIndex);if(![0,1,2].includes(part)||!campaignOpen(s,stage,part))return;
    if(picked&&Number(picked.commissionIndex)!==part)picked=null;commissionIndex=part;
  }
  switch(action){
    case 'auto-run-visibility':s.showAutoRun=!s.showAutoRun;if(!s.showAutoRun)stopAuto();save();render();settings();break;
    case 'home':go('home');break;
    case 'start':start();break;
    case 'story-intro':openStory('intro');break;
    case 'story-outro':if(s.adminUnlocked||restoredPlaces(s).length===5)openStory('outro');break;
    case 'story-skip':finishStory();break;
    case 'story-toggle':storyPlayer?.toggle();break;
    case 'story-fullscreen':storyFullscreen();break;
    case 'intro-done':s.introSeen=true;dialog.close();go('map');break;
    case 'map':if(screen==='reward'){restoredFlash=pendingRestoration;pendingRestoration=null;}selectedStage=STAGES.find(t=>!restoredPlaces(s).includes(t.id)&&isStageOpen(s,t.id))?.id||5;arrived=true;go('map');break;
    case 'map-overview':case 'map-explore':if(screen==='map'&&restoredPlaces(s).length===STAGES.length){mapOverview=action==='map-overview';questOpen=false;autoEnter=false;render();document.querySelector('#main')?.focus({preventScroll:true});document.querySelector('#announcer').textContent=mapOverview?'다섯 장소를 모두 복구한 마을이야. 중앙 코어가 빛나고 있어.':'마을 산책을 시작해. 길이나 건물을 눌러 봐.';}break;
    case 'map-select':selectMap(Number(id));break;
    case 'quest-toggle':setQuestOpen(!questOpen);return;
    case 'locked-next':dialog.close();selectMap(Number(id));break;
    case 'auto-run':if(!s.showAutoRun)break;if(autoRun){stopAuto();document.querySelector('#announcer').textContent='자동 진행을 멈췄어.';break;}
      autoRun={stage,step,waiting:false,clue:null,ran:null,timer:null};feedback={good:true,text:'자동 진행 중이야. 문제는 네가 직접 풀어 줘. 아무 곳이나 누르면 멈춰.'};render();autoRun.timer=later(autoTick,700);break;
    case 'map-interact':map?.interact?.();break;
    case 'map-walk':autoEnter=false;map?.walk?.(id);break;
    // Hand toggle: no re-render, so the walking map and its camera keep their place.
    case 'map-fit':cancelMapWalk();map?.fit?.();mapPan=document.querySelector('[data-action="map-pan"]')?.getAttribute('aria-pressed')==='true';break;
    case 'map-pan':mapPan=el.getAttribute?.('aria-pressed')!=='true';map?.stop?.();cancelMapWalk();map?.pan?.(mapPan);el.setAttribute('aria-pressed',String(mapPan));document.querySelector('#announcer').textContent=mapPan?'손바닥 켜짐. 지도를 손가락으로 밀어서 둘러봐.':'손바닥 꺼짐. 하루 쪽으로 화면이 돌아왔어.';break;
    case 'map-prev':case 'map-next':selectMap(Math.max(1,Math.min(5,selectedStage+(action==='map-prev'?-1:1))));break;
    case 'enter':enter(Number(id));break;
    case 'replay-stage':enter(Number(id),true);break;
    case 'review-activities':reviewActivities(Number(id)||stage);break;
    case 'review-open':reviewOpen(Number(id),Number(value));break;
    case 'commission-open':dialog.close();requestCommission(Number(id),Number(value)||0);break;
    case 'commission-letter':if(campaignOpen(s,Number(id),0))modal('주민에게서 온 편지',commissionLetter(s,Number(id)));break;
    case 'commission-accept':if(isStageOpen(s,Number(id))&&campaignOpen(s,Number(id),0)){dialog.close();openCommission(Number(id),campaignDone(s,Number(id),0)&&!campaignDone(s,Number(id),1)?1:0);}break;
    case 'commission-part':if(screen==='commission'&&[0,1].includes(Number(value))&&campaignOpen(s,stage,Number(value))){commissionIndex=Number(value);requestCard=null;feedback=null;picked=null;render();}break;
    case 'request-card':if(screen==='commission'){const n=requestCards(s,stage,requestParts(stage,commissionIndex)).length,k=Number(value);if(Number.isInteger(k)&&k>=0&&k<n){requestCard=k;feedback=null;picked=null;render();}}break;
    case 'broadcast-pair':case 'record-pair':{
      if(screen!=='commission'||commissionIndex===2||stage!==(action==='broadcast-pair'?3:4))break;
      const card=requestCards(s,stage,requestParts(stage,commissionIndex))[requestCard];
      if(!card||card.part!==commissionIndex)break;
      const [first,second]=action==='broadcast-pair'?card.rows.slice(1):card.rows;
      if(first?.key!==key||!second)break;
      const pairs=pairedOptions(first,second);
      const pair=pairs.find(([o])=>o[0]===value);
      if(!pair||!chooseCommission(s,stage,card.part,first.key,pair[0][0])||!chooseCommission(s,stage,card.part,second.key,pair[1][0]))break;
      feedback=null;render();progressRequest();break;
    }
    case 'commission-choice':if(screen==='commission'&&chooseCommission(s,stage,commissionIndex,key,value)){feedback=null;render();progressRequest();}break;
    case 'commission-sort':if(screen==='commission'&&chooseCommission(s,stage,commissionIndex,id,value)){picked=null;feedback=null;render();progressRequest();}break;
    case 'commission-submit':if(screen==='commission')submitCommission();break;
    case 'commission-next':if(screen==='commission'){if(commissionIndex<2&&campaignDone(s,stage,0)&&campaignDone(s,stage,1)){if(challengeLeft())toChallenge();else go('reward');}else if(commissionIndex===2)go('reward');}break;
    case 'note-page':turnNotePage(el.closest('.note-book'),Number(value));return;
    case 'commission-evidence':if(screen==='commission'){evidenceOpen=!evidenceOpen;campaignDraft(s,stage,commissionIndex).usedTool=true;const toolId=stage===2?1:stage-1;if(restoredPlaces(s).includes(toolId)&&!s.toolUses.includes(String(toolId)))s.toolUses.push(String(toolId));save();}break;
    case 'commission-level':if(screen==='commission'&&[1,2,3].includes(Number(value))){const d=campaignDraft(s,stage,commissionIndex);d.level=Number(value);d.prediction='';feedback=null;render();}break;
    case 'commission-predict':if(screen==='commission'&&['more','same','less'].includes(value)){campaignDraft(s,stage,commissionIndex).prediction=value;feedback=null;render();}break;
    case 'commission-trial':if(screen==='commission'){if(!runCommissionTrial(s,stage,commissionIndex))say('시험 전에 결과를 예상해 줘. 예상은 틀려도 괜찮아.');else{feedback={good:true,text:'시험 결과를 표에 적었어. 두 항목을 함께 비교해 줘.'};render();}}break;
    case 'gallery':go('gallery');break;
    // Room 1 shows two displays on one screen; the learner's first-criterion card swaps in for them (no redraw, nothing saved).
    case 'first-gallery':{const on=el.closest('.museum-exhibit').classList.toggle('first-view');el.setAttribute('aria-pressed',String(on));el.textContent=on?el.dataset.on:el.dataset.off;break;}
    case 'relay-pick':if(screen==='mission'&&stage===3&&step===4&&relay?.phase==='pick'&&relayAnimals(s).includes(id)){const check=relayCheck(RELAY_SECTIONS[relay.section].id,id);relay.note=check.text;relay.wrong=check.ok?'':id;if(check.ok){relay.animal=id;relay.phase='ready';}playSound(s.soundEnabled,check.ok?'correct':'wrong');render();document.querySelector('#announcer').textContent=check.text;}break;
    case 'relay-repick':if(screen==='mission'&&stage===3&&step===4&&relay?.phase==='ready'){relay.phase='pick';relay.animal='';relay.note='';render();}break;
    // Without 3D the picked animal crosses its place at once; with 3D the learner walks it there.
    case 'relay-go':if(screen==='mission'&&stage===3&&step===4&&relay?.phase==='ready'){if(!can3d()){crossRelaySection(relay);break;}relay.phase='run';relay.hint=false;relay.token++;render();document.activeElement?.blur?.();}break;
    case 'relay-conclude':if(screen==='mission'&&stage===3&&step===4&&relay?.phase==='done'&&['place-part','color','size'].includes(value)){relayConclusion=value;render();}break;
    case 'relay-again':if(screen==='mission'&&stage===3&&step===4&&relay?.phase==='done'){relay={section:0,phase:'pick',animal:'',note:'',wrong:'',hint:false,token:relay.token+1,used:{}};render();}break;
    case 'broadcast-next':if(screen==='commission'){const card=requestCards(s,stage,requestParts(stage,commissionIndex))[requestCard];if(card?.kind==='broadcast'&&cardReady(s,stage,card)){heardBroadcasts.add(broadcastKey(card));feedback=null;progressRequest();}}break;
    case 'advance':advance();break;
    case 'previous':previous();break;
    case 'nav-back':if(browserDepth>0&&pageHistory)pageHistory.back();else back();break;
    case 'inspect':{
      if(id){if(!OBSERVE_PAIRS[round()]?.includes(id))return;s.activeAnimal=id;zoom=false;}
      focusIndex=Math.max(0,Math.min(2,Number(value)||0));pendingRelooks.delete(OBSERVATIONS[s.activeAnimal]?.[focusIndex]?.id);feedback=null;render();break;
    }
    case 'animal-tab':if(OBSERVE_PAIRS[round()].includes(id)){focusForestObservation(id);zoom=false;feedback=null;render();}break;
    // A wrong description sends the learner to the evidence: the specimen zooms to that part. A first-try match is called out.
    case 'observe':{const o=Object.values(OBSERVATIONS).flat().find(o=>o.id===id);if(!o||s.observed.includes(id)||pendingRelooks.has(id))return;const owner=Object.keys(OBSERVATIONS).find(k=>OBSERVATIONS[k].includes(o));
      if(value&&value!=='right'){pendingRelooks.add(id);const tries=s.observeTries??={};if(!s.observed.includes(id))tries[id]='helped';if(owner){s.activeAnimal=owner;focusIndex=OBSERVATIONS[owner].indexOf(o);}const chosen=o.wrong[Number(String(value).split('-')[1])]?.replace(/\.$/,'');say((chosen?withParticle('‘'+chosen+'’','은/는')+' 그림과 달라. ':'')+'그림에서 '+withParticle(o.look||o.label)+' 크게 확대해 봐. 무엇이 보여?',false,['observe:'+value]);focusLook();return;}
      const fresh=!s.observed.includes(id),tries=s.observeTries??={},first=fresh&&!tries[id];if(!s.observed.includes(id)){s.observed.push(id);tries[id]??='first';}feedback=null;render();document.querySelector('#announcer').textContent=first?'한 번에 찾았어! 특징을 기록했어.':tries[id]==='helped'?'다시 보고 찾았어! 특징을 기록했어.':'특징을 기록했어.';if(fresh&&screen==='mission'&&stage===1&&step%2===0&&OBSERVE_PAIRS[round()].includes(owner)&&OBSERVE_REQUIRED[owner]===id)scheduleActivityProgress(continueForest);break;}
    case 'aha-pick':{const o=Object.values(OBSERVATIONS).flat().find(o=>o.id===id);if(!o?.ahaQ||!s.observed.includes(id)||![0,1].includes(Number(value)))break;(s.ahaPicks??={})[id]=Number(value);render();break;}
    case 'zoom':zoom=!zoom;render();break;
    case 'scan-use-image':if(screen==='mission'&&(stage===1&&step%2===0||stage===3&&step<2))fail3d();break;
    case 'scan-reset':viewer?.call('reset');break;
    case 'dome-tilt':toggleTilt(el);break;
    case 'compare-look':if(screen==='mission'&&stage===1&&step%2===1&&OBSERVE_PAIRS[round()].includes(id)){lookAgain('compare-look',id);modal(`${ANIMALS[id].name} 사진 다시 보기`,`<figure class="look-again-photo">${animal(id,'specimen-photo')}<figcaption>${ANIMALS[id].name}</figcaption></figure><ul class="look-again-notes">${OBSERVATIONS[id].filter(o=>s.observed.includes(o.id)).map(o=>`<li><b>${o.label}</b> ${o.text}</li>`).join('')}</ul><div class="dialog-actions">${btn(lockedKind()?'다른 사진도 보기':'다시 고르기','close-dialog','primary','autofocus')}</div>`);}break;
    case 'compare-focus':if(screen==='mission'&&stage===1&&step%2===1&&COMPARE_FOCUS[round()]&&!compareDone(s,round())){compareFocus[round()]=['common','difference'].includes(value)?value:'';feedback=null;render();}break;
    case 'compare-answer':{
      if(screen!=='mission'||stage!==1||step%2!==1||lockedKind()==='compare')return;
      const question=COMPARES[round()].find(q=>q.key===key),answers=s.compares[round()];
      if(!question||answers[key]===`${key}-${question.answer}`)return;
      const option=question.options.find(([candidate])=>value===`${key}-${candidate}`);
      if(!option)return;
      noteTry(s,`compare:${round()}:${key}`,value===`${key}-${question.answer}`);
      answers[key]=value;
      // First wrong pick on a question points back to the records; the reason sentence (which can give the fact away) comes from the second (A8 wording).
      if(value!==`${key}-${question.answer}`){const n=(compareMisses[`${round()}:${key}`]=(compareMisses[`${round()}:${key}`]||0)+1);lockChoices('compare',['compare-look'],[...OBSERVE_PAIRS[round()]],()=>{delete s.compares[round()][key];});say(n===1?(key==='common'?'한 번 더 생각해 보자. 이 설명이 두 동물 모두에게 정말 있었는지 관찰 기록에서 확인해 봐.':'한 번 더 생각해 보자. 한 동물에게만 있던 것이 무엇인지 관찰 기록에서 확인해 봐.'):(option[2]||'두 동물의 모습을 다시 살펴봐.'),false,['compare:'+key]);focusLook();return;}
      playSound(s.soundEnabled,'correct');feedback={good:true,text:option[1],answeredCompare:key};render();
      scheduleActivityProgress(continueForest);break;
    }
    case 'first-criterion':{
      if(!firstSortBeat()||!chooseFirstCriterion(s,value))return;
      feedback=null;save();render();document.querySelector('#announcer').textContent=FIRST_SORT[value].question;break;
    }
    case 'first-criterion-reset':{
      if(!firstSortBeat()||firstSortDone(s))return;
      Object.assign(s.firstSort,{criterion:'',answers:{},reason:''});feedback=null;save();render();break;
    }
    case 'first-sort':{
      if(!firstSortBeat()||lockedKind()==='compare')return;
      const result=placeFirstSort(s,id,value);if(!result)return;
      if(result==='wrong'){lockChoices('compare',['compare-look'],[id]);say(`${ANIMALS[id].name}의 ${withParticle(FIRST_SORT[s.firstSort.criterion].word,'을/를')} 사진에서 다시 살펴봐.`,false,['first:'+id]);focusLook();return;}
      playSound(s.soundEnabled,'correct');save();
      const now=firstSortStep(s);feedback=now==='reason'?{good:true,text:'같은 기준으로 두 무리로 나눴어! 이유를 한 줄로 남겨 줘.'}:null;render();
      // A fast second tap lands where the field has just appeared: it cannot take focus for a moment, so the keyboard does not jump up.
      const field=now==='reason'&&document.querySelector('#first-reason');if(field){field.disabled=true;globalThis.setTimeout?.(()=>{field.disabled=false;},450);}
      break;
    }
    case 'first-reason-fill':{
      if(!firstSortBeat()||firstSortStep(s)!=='reason')return;
      s.firstSort.reason=FIRST_SORT[s.firstSort.criterion].because;save();
      const field=document.querySelector('#first-reason');if(field)field.value=s.firstSort.reason;
      document.querySelector('#announcer').textContent='관찰 기록을 넣었어. 고쳐 써도 돼.';break;
    }
    case 'first-reason-done':{
      if(!firstSortBeat()||firstSortStep(s)!=='reason')return;
      if(!claimFirstSort(s))return say('이유를 두 글자 넘게 한 줄로 써 줘. 버튼으로 관찰 기록을 넣어도 돼.',false,['first:reason']);
      // Like a forest answer, the finished record shows for a moment before the next pair: a fast second tap meets no control.
      playSound(s.soundEnabled,'correct');feedback={good:true,text:'내 기준과 이유를 기록했어!'};save();render();scheduleActivityProgress(continueForest);break;
    }
    case 'compare':{const c=s.compares[round()];for(const k of ['common','difference'])if(c[k]===value)delete c[k];if(['common','difference'].includes(key))c[key]=value;feedback=null;render();break;}
    case 'sort':{if(!SORT_ANIMALS.includes(id))break;if(value==='pool')delete s.sorts[round()][id];else s.sorts[round()][id]=value;feedback=null;render();
      if(stage===2&&step===0&&SORT_ANIMALS.every(animal=>s.sorts[0][animal]))scheduleActivityProgress(continueGarden);
      // A card that breaks the everyday guess (a bird that cannot fly, a sea animal that is not a fish) explains itself once it lands in the right place.
      const key=round()?s.criteria[1]:'wings';if(value===(ANIMALS[id][key]?'yes':'no')&&ANIMALS[id].aha)toast('알고 보니! '+ANIMALS[id].aha,document.querySelector(`.drag-card[data-id="${id}"]`)||el);break;}
    case 'criterion':if(round()===1&&s.criteria[1]!==value){s.sorts[1]={};s.inquiry.reclass[1]={prediction:'',revealed:false};s.inquiry.verify[1].checked='';}s.criteria[round()]=value;feedback=null;render();break;
    case 'habitat':{stopMotion();if(Object.hasOwn(HABITATS,id)||Object.hasOwn(DOME_ZONES,id))activeHabitat=id;const d=DISCOVERIES.slice(step*3,step*3+3).find(x=>x.habitat===id);if(d&&!s.discovered.includes(d.id))s.discovered.push(d.id);if(DOME_ZONES[id])looked.add(id);feedback=null;render();break;}
    case 'discover':{const d=DISCOVERIES.find(x=>x.id===id);if(!d)return;if(!s.discovered.includes(id))s.discovered.push(id);feedback=null;render();break;}
    // Item 6: the broadcast run. The path and part picked are turned into the three existing row answers.
    case 'cast-place':case 'cast-part':{const card=screen==='commission'?requestCards(s,stage,requestParts(stage,commissionIndex))[requestCard]:null;if(card?.kind!=='broadcast'||!card.animal||campaignDone(s,stage,card.part))break;const row=card.rows[action==='cast-place'?0:1];if(!row.options.some(o=>o[0]===value))break;
      cast={...(cast?.animal===card.animal?cast:{animal:card.animal,part:requestDraft(s,stage,card.part).answers[card.rows[1].key]}),[action==='cast-place'?'place':'part']:value,ran:false};feedback=null;render();break;}
    case 'cast-go':{const card=screen==='commission'?requestCards(s,stage,requestParts(stage,commissionIndex))[requestCard]:null;if(card?.kind!=='broadcast'||!card.animal||campaignDone(s,stage,card.part))break;if(cast?.animal!==card.animal)cast={animal:card.animal,part:requestDraft(s,stage,card.part).answers[card.rows[1].key]};if(!cast.part)break;
      const [place,body,life]=card.rows,known=explorationAnswers(s,stage,card.part),draft=requestDraft(s,stage,card.part),where=known[place.key]||cast.place||draft.answers[place.key],move=pairedOptions(body,life).find(([p])=>p[0]===cast.part)?.[1][0];if(!where||!move)break;
      if(!Object.hasOwn(known,place.key))chooseCommission(s,stage,card.part,place.key,where);chooseCommission(s,stage,card.part,body.key,cast.part);chooseCommission(s,stage,card.part,life.key,move);
      cast={...cast,place:where,ran:true,ok:where===place.answer&&cast.part===body.answer};feedback=null;render();progressRequest();break;}
    case 'swim-continue':if(screen==='mission'&&stage===5&&step===0&&swimTest?.open&&swimTest.crossed)advance(true);break;
    case 'swim-retry':if(screen==='mission'&&stage===5&&step===0&&swimTest?.open){
      swimTest.open=false;repairingWorkshop=true;
      const feature=swimTest.crossed;
      say(feature?'발로 물을 밀 때 쓰는 동물의 특징을 다시 골라 봐.':swimTest.why||'부품을 다시 살펴봐.',false,[feature?'design:feature':'design:part']);
      progressWorkshopDesign();
    }break;
    case 'link-part':{const id=linkAnimal(step);if(screen!=='mission'||stage!==3||(step!==2&&step!==3)||lockedKind()==='link'||linkDone(id,s.links[id])||!partOptions(id).some(o=>o.value===value))break;s.links[id].body=value;linkTry=null;feedback=null;render();break;}
    case 'link-try':{const id=linkAnimal(step),held=s.links[id]?.body;if(screen!=='mission'||stage!==3||(step!==2&&step!==3)||!held||linkDone(id,s.links[id]))break;const r=tryCourse(id,held);linkTry={id,part:held,...r};if(r.crossed)crossLink(id);else{lockChoices('link',['link-look'],['video'],dropPart);feedback=null;render();focusLook();}break;}
    case 'link-look':{const id=linkAnimal(step);if(screen!=='mission'||stage!==3||(step!==2&&step!==3))break;lookAgain('link-look','video');const name=ANIMALS[id].name;modal(`${name} 영상 다시 보기`,`<figure class="look-again-video"><video src="${motionVideoURL(id)}" poster="${motionVideoURL(id,'webp')}" muted playsinline autoplay loop controls aria-label="${name} 관찰 영상"></video><figcaption>${withParticle(name,'이/가')} 어느 몸 부분으로 움직이는지 봐.</figcaption></figure><div class="dialog-actions">${btn('다시 고르기','close-dialog','primary','autofocus')}</div>`);break;}
    case 'link':{if(!['frog','crab'].includes(id))break;const l=s.links[id],kind=el.dataset.kind;if(key==='pool'){for(const k of Object.keys(l))if(l[k]===value)delete l[k];}else if(['environment','body','life'].includes(key)){if(kind&&kind!==key)return say(`이 칸에는 ‘${{environment:'사는 곳',body:'몸의 특징',life:'움직이는 방법'}[key]}’ 카드가 들어가.`);l[key]=value;}feedback=null;render();progressAnswer(Object.keys(l).length===3);break;}
    // Holding a part and tapping the one already on the product swaps them (the tap used to pick up the old part instead).
    case 'pick':{const spot=picked?.ref?.startsWith('part-')&&picked.ref!==el.dataset.ref?el.closest?.('.part-spot[data-drop-action="design-part"]'):null;
      if(spot){const {action,dataset}=dropData(picked,spot.dataset);dropCard(action,dataset);return;}
      picked=picked?.ref===el.dataset.ref?null:{...el.dataset};render();break;}
    case 'place':{if(!picked){playSound(s.soundEnabled);toast('먼저 옮길 카드를 눌러 줘.',el);break;}const {action,dataset}=dropData(picked,el.dataset);dropCard(action,dataset);return;}
    case 'flashlight-clue':if(screen==='mission'&&stage===4&&step%2===0){const c=CASES[round()],k=c.clues[Number(value)];if(k){if(s.cases[round()].opened.includes(k.id)){lookAgain('flashlight-clue','clue:'+value);modal('발견한 단서',clueFoundView(c,Number(value),true));}else act('flashlight-collect',{dataset:{value}});}}break;
    case 'flashlight-collect':if(screen==='mission'&&stage===4&&step%2===0){const c=CASES[round()],a=s.cases[round()],k=c.clues[Number(value)];if(!k)break;const fresh=!a.opened.includes(k.id);if(fresh){a.opened.push(k.id);lookAgain('flashlight-collect','new');}dialog.close();feedback=null;save();render();if(fresh)playSound(s.soundEnabled,'star');document.querySelector('.flashlight-hotspot[data-value="'+value+'"]')?.focus({preventScroll:true});document.querySelector('#announcer').textContent=k.kind+' 단서를 발견 수첩에 붙였어. '+(a.opened.length<2?'다른 특징도 찾아보자.':'모은 단서에 맞는 동물을 골라 봐.');progressInvestigation();}break;
    case 'flashlight-guess':if(screen==='mission'&&stage===4&&step%2===0){const c=CASES[round()],a=s.cases[round()];if(a.opened.length<2){say('손전등으로 서로 다른 단서를 두 개 이상 찾아 봐.');break;}modal('이 동물은 누구일까?',flashlightGuessView(c,a,lockedKind()==='case-animal'?choiceLock.lock.todo():null));}break;
    case 'case-animal':if(screen==='mission'&&stage===4&&step%2===0&&lockedKind()!=='case-animal'&&s.cases[round()].opened.length>=2&&CASES[round()].candidates.includes(id)){const c=CASES[round()],a=s.cases[round()];a.candidate=id;
      // The hint names the first clue the animal does not fit; with no such clue it asks for one more clue.
      if(id!==c.animal){const k=a.opened.map(x=>clueOf(c,x)).find(x=>x&&!x.fits.includes(id));lockChoices('case-animal',['flashlight-clue','flashlight-collect'],[k?'clue:'+c.clues.indexOf(k):'new'],()=>{s.cases[round()].candidate='';});}dialog.close();feedback=null;render();document.querySelector('.flashlight-note:not(.locked)')?.focus();progressInvestigation();if(lockedKind()==='case-animal')focusLook();}break;
    case 'case-continue':{
      if(stage!==4||step%2!==0)break;
      const a=s.cases[round()];
      if(a.opened.length<2){feedback={text:'손전등으로 반짝이는 곳을 비춰 봐. 서로 다른 단서 두 개 이상을 발견 수첩에 붙여 줘.',good:false};render();document.querySelector('.flashlight-hotspot:not(.found)')?.focus();break;}
      if(!a.candidate){modal('이 동물은 누구일까?',flashlightGuessView(CASES[round()],a));break;}
      panelPages.set(panelKey('.case-activity'),a.candidate?1:0);render();
      document.querySelector('.flashlight-note:not(.locked):not(.selected)')?.focus();break;
    }
    case 'case-reset':choiceLock=null;Object.assign(s.cases[round()],{opened:[],grounds:[],candidate:'',excluded:{}});clueIndex=0;feedback=null;render();break;
    // Spent energy stays spent even when the answer changes (screen 08); 'case-reset' starts a fresh investigation.
    case 'clue-spend':{const c=CASES[round()],a=s.cases[round()],k=c.clues[Number(value)];if(!k||a.opened.includes(k.id))break;if(a.opened.length>=CLUE_ENERGY)return say('조사 에너지를 다 썼어. 연 단서로 판단하거나 ‘다시 조사’를 눌러 봐.');a.opened.push(k.id);feedback=null;save();render();break;}
    case 'case-habitat':{const a=s.cases[round()],c=CASES[round()];if(!Object.hasOwn(HABITATS,value)||lockedKind()==='case-life')break;noteTry(s,`habitat:${round()}`,value===c.habitat);a.habitat=value;save();if(value!==c.habitat){lockChoices('case-life',['case-evidence'],['evidence'],()=>{s.cases[round()].habitat='';});say(`이 풍경은 ${withParticle(ANIMALS[c.animal].name,'을/를')} 만난 곳과 달라.`,false,['case:habitat']);focusLook();break;}feedback=null;render();progressAnswer(!!a.reason);break;}
    case 'case-reason':{const a=s.cases[round()],c=CASES[round()];if(a.habitat!==c.habitat||!c.reasons.some(([id])=>id===value)||lockedKind()==='case-life')break;a.reason=value;save();if(value!==c.reason)lockChoices('case-life',['case-evidence'],['evidence'],()=>{s.cases[round()].reason='';});feedback=null;render();progressAnswer(true);if(lockedKind())focusLook();break;}
    case 'case-evidence':if(screen==='mission'&&stage===4&&step%2===1){lookAgain('case-evidence','evidence');modal('내가 찾은 증거',journeyEvidenceView(CASES[round()],s.cases[round()]));}break;
    case 'design-problem':{const prior=s.designs[round()].problem;if(!selectDesignProblem(s,round(),value))break;report=null;feedback={good:true,text:`${PROBLEMS[prior]?.product||'이전 초안'} 기록은 그대로 보관했어. ${PROBLEMS[value].product} 초안을 이어서 만들어 봐.`};render();break;}
    case 'source-seen':s.designs[round()].experiment.sourceSeen=true;feedback={good:true,text:'이 특징을 물건의 어느 부분에 쓸까?'};render();break;
    case 'design-choice':if(['feature','structure'].includes(key))s.designs[round()][key]=value;if(key==='feature')s.designs[round()].experiment.sourceSeen=true;s.designs[round()].explanation='';report=null;feedback=null;render();progressWorkshopDesign();break;
    // A part dropped on a spot of the product (screen 09); dropped back on the tray it comes off.
    case 'design-part':{const d=s.designs[round()];if(key==='pool'){if(d.structure===value){d.structure='';d.spot='';}}else if(PRODUCTS[d.problem]?.spots.some(x=>x[0]===key)&&STRUCTURES.some(x=>x[0]===value)){d.structure=value;d.spot=key;}else break;d.explanation='';report=null;feedback={good:true,text:key==='pool'?'부품을 상자로 돌려놓았어. 그린 선은 그대로야.':PRODUCTS[d.problem].spots.find(x=>x[0]===key)[1]+'에 부품을 붙였어.'};render();if(key!=='pool')progressWorkshopDesign();break;}
    case 'studio-download':if(s.studioRecord)downloadStudioArtwork(s.studioRecord).catch(()=>say('그림을 저장하지 못했어. 다시 눌러 줘.'));break;
    case 'sketch-toggle':sketching=!sketching;render();if(!sketching)progressWorkshopDesign();break;
    case 'sketch-undo':s.designs[round()].strokes.pop();render();break;
    case 'verify-run':s.inquiry.verify[0].ran=true;panelPages.set(panelKey('.verify-steps'),1);feedback=null;render();break;
    case 'verify-cause':s.inquiry.verify[0].cause=value;if(value==='opinion')panelPages.set(panelKey('.verify-steps'),2);feedback=null;render();if(value!=='opinion')progressAnswer(true);break;
    case 'verify-fix':s.inquiry.verify[0].fix=value;act('verify-recheck',{dataset:{}});break;
    case 'verify-recheck':{const x=s.inquiry.verify[0];if(!x.fix)break;noteTry(s,'verify:fix',OBSERVABLE.includes(x.fix));x.checked=x.fix;feedback=null;render();if(!OBSERVABLE.includes(x.fix))say(`‘${CRITERIA[x.fix]}’로도 결과가 달라. 몸에서 확인할 수 있는 기준을 골라 봐.`);else progressAnswer(true);break;}
    case 'verify-own':if(OWN_CRITERIA.includes(s.criteria[1]))s.inquiry.verify[1].checked=s.criteria[1];feedback=null;render();break;
    case 'sort-predict':s.inquiry.reclass[round()].prediction=value;s.inquiry.reclass[round()].revealed=false;render();break;
    case 'sort-reveal':{const before=groupRects();if(s.inquiry.reclass[round()].prediction)s.inquiry.reclass[round()].revealed=true;render();flipGroups(before);break;}
    case 'sort-before':{const before=groupRects();s.inquiry.reclass[round()].revealed=false;render();flipGroups(before);break;}
    case 'case-hint':caseHint=!caseHint;render();break;
    case 'clue-open':clueIndex=Math.max(0,Math.min(4,Number(value)||0));render();break;
    case 'motion-fullscreen':toggleMotionFullscreen(document.querySelector('.motion-player')).catch(()=>{document.querySelector('#announcer').textContent='전체화면을 열지 못했어. 이 화면에서 영상을 계속 볼 수 있어.';});return;
    case 'motion-play':motionPlaying=!motionPlaying;motionTime=0;if(motionPlayer){if(motionPlaying)motionPlayer.play();else motionPlayer.pause();paintMotion();}else render();return;
    case 'motion-slow':motionSlow=!motionSlow;if(motionPlayer){motionPlayer.setSlow(motionSlow);paintMotion();}else render();return;
    case 'motion-frame':stopMotion(false);motionPhase=Number(value)||0;if(motionPlayer){motionPlayer.seek(motionPhase);paintMotion();}else render();return;
    case 'motion-predict':if(Object.hasOwn(MOTIONS,id)&&['part','other'].includes(value)){s.inquiry.motionPredictions[id]=value;feedback=null;render();}break;
    case 'motion-retry':failedMotionVideos.delete(id);motionPhase=0;motionPlaying=false;render();break;
    case 'motion-photo':{const photo=normalizeMotionPhoto(s.inquiry.motionPhotos?.[id]);if(photo)modal('내가 찍은 전시 사진','<figure class="motion-photo-review"><img src="'+photo.dataURL+'" alt="영상에서 직접 고른 전시 사진"><figcaption>내가 고른 '+photo.time.toFixed(1)+'초의 순간</figcaption></figure><div class="dialog-actions">'+btn('닫기','close-dialog','primary')+'</div>');}break;
    case 'motion-capture':if(Object.hasOwn(MOTIONS,id)){
      const captured=motionPlayer?.capture?.(),photo=normalizeMotionPhoto(captured);
      if(motionPlayer&&!photo){document.querySelector('#announcer').textContent='재생 버튼을 누르고 영상이 보이면 다시 사진을 찍어 줘. 이전 사진은 그대로야.';break;}
      if(!motionPlayer&&s.inquiry.motionPhotos?.[id]){say('영상이 다시 열리면 새 사진을 찍을 수 있어. 이전에 찍은 사진은 보관하고 있어.');break;}
      stopMotion(false);if(captured)motionPhase=captured.phase;const frame=motionPlayer?videoFrameAt(id,motionPhase):frameAt(motionPhase);
      s.inquiry.motion[id]=MOTION_KEY_FRAME;s.inquiry.motionEvidence[id]={frame,phase:motionPhase,source:motionPlayer?'video':'diagram'};
      if(photo)(s.inquiry.motionPhotos??={})[id]=photo;
      if(photo&&app.querySelector?.('.motion-observer')){
        showMotionPhoto(id,photo);document.querySelector('#announcer').textContent='찰칵! 전시관에 보낼 사진을 골랐어.';
      }else say(photo?'찰칵! 전시관에 보낼 사진 한 장을 골랐어.':'설명 그림의 관찰 기록을 남겼어. 영상이 다시 열리면 전시 사진도 찍어 봐.',true);
      if(DISCOVERIES.slice(step*3,step*3+3).some(d=>d.animal===id))scheduleActivityProgress(continueMotion);
    }break;
    case 'feature-zoom':{if(!['web','shell','fur'].includes(el.dataset.kind))break;modal('동물 특징 크게 보기',`<div class="feature-enlargement">${anatomy(el.dataset.kind)}</div><div class="dialog-actions">${btn('닫기','close-dialog','primary')}</div>`);break;}
    case 'photo-zoom':{const img=el.querySelector('img');if(!img)break;if(stage===1&&screen==='mission'&&step%2===0&&pendingRelooks.delete(activeRelook()))render();const x=el.style.getPropertyValue('--focus-x')||50,y=el.style.getPropertyValue('--focus-y')||50;modal('사진 크게 보기',`<div class="photo-zoom"><div class="detail-crop zoom-crop" style="--focus-x:${Number(x)};--focus-y:${Number(y)}"><img src="${esc(img.src)}" alt="${esc(img.alt)} 확대"></div><figure class="zoom-whole"><img src="${esc(img.src)}" alt="${esc(img.alt)} 전체"><span class="zoom-ring" style="left:${Number(x)}%;top:${Number(y)}%"></span><figcaption>전체 모습에서 동그라미가 확대한 곳이야.</figcaption></figure></div><div class="dialog-actions">${btn('닫기','close-dialog','primary')}</div>`);break;}
    case 'lens-animal':modal('확대 관찰',lensTool(id,0));break;
    case 'lens-part':modal('확대 관찰',lensTool(id,Number(value)||0));break;
    case 'notebook':notebook();break;
    case 'tool':tool(Number(id));break;
    case 'settings':settings();break;
    case 'concept-open':openConcept(id);break;
    case 'broadcast-video':if(screen==='commission'&&stage===3&&commissionIndex===2&&campaignOpen(s,3,2)&&['camel','penguin'].includes(id))openConcept(id,{broadcastEvidence:true});break;
    case 'concept-play':conceptPlayer?.play();break;
    case 'concept-replay':conceptPlayer?.replay();break;
    case 'map-sound':{
      if(screen!=='map')return;
      const on=!hasSound(s),label=on?'소리 끄기':'소리 켜기';
      s.soundEnabled=on;s.musicOn=on;s.voiceOn=on;save();if(!on){silence();stopVoices();stopMusic(true);}syncMusic();
      el.innerHTML=icon(on?'sound':'muted');el.setAttribute('aria-label',label);el.setAttribute('aria-pressed',String(on));el.title=label;break;
    }
    case 'music-toggle':s.musicOn=s.musicOn===false;save();if(s.musicOn===false)stopMusic(true);syncMusic();settings();break;
    case 'sound':s.soundEnabled=!s.soundEnabled;save();if(!s.soundEnabled)silence();else playSound(true);render();if(dialog.open)settings();break;
    case 'voice-toggle':s.voiceOn=s.voiceOn===false;save();if(s.voiceOn===false)stopVoices();render();if(dialog.open)settings();break;
    case 'admin':togglePreview();settings();break;
    case 'preview-end':if(studentSnapshot)togglePreview();break;
    case 'close-dialog':if(completionRoute){finishCompletion();break;}dialog.close();resumeActivityProgress();break;
    case 'reset-confirm':modal('탐험 기록을 초기화할까요?',`<p>관찰 기록·탐사 도구·주민 답장·발명 작품과 그림·이전 버전 기록이 이 기기에서 모두 지워져요. 소리 설정은 그대로 남아요.</p><div class="dialog-actions">${btn('취소','close-dialog','secondary','autofocus')}${btn('기록 지우기','reset','danger')}</div>`);break;
    case 'reset':{const next=Object.assign(freshExpedition(),{soundEnabled:s.soundEnabled,soundVolume:s.soundVolume,voiceOn:s.voiceOn,musicOn:s.musicOn,musicVolume:s.musicVolume});ensureCampaign(next);if(!studentSnapshot&&!recordStore.write(next,{replace:true})){storageHelp();break;}stopMotion();forgetVisit();focusIndex=0;clueIndex=0;s=next;if(studentSnapshot)s.adminUnlocked=true;commissionIndex=0;evidenceOpen=false;navigation.reset();stage=1;step=0;selectedStage=1;activeHabitat='forest';zoom=false;sketching=false;stroke=null;dialog.close();go('home');break;}
    case 'ending':if(s.adminUnlocked||restoredPlaces(s).length===5)go('ending');break;
    case 'download':download();break;
    case 'certificate-png':{const paper=app.querySelector('.cert-paper');if(paper)saveCertificatePng(paper).catch(()=>{document.querySelector('#announcer').textContent='인증서를 저장하지 못했어. 다시 눌러 줘.';});break;}
    case 'certificate-close':if(browserDepth>0&&pageHistory)pageHistory.back();else if(!back({skipStory:true}))go('map');break;
    case 'print-certificate':if(typeof window.print==='function')window.print();break;
    case 'dome-look':if(DOME_ZONES[el.dataset.id]){stopMotion();looked.add(el.dataset.id);activeHabitat=el.dataset.id;feedback=null;render();}break;
    case 'map-retry':
      if(screen!=='map'||!mapFailed)break;
      if(mapModuleFailed){
        history.replaceState({...history.state,frontdoorAction:'map'},'');location.reload();return;
      }
      render();break;
    case 'map-direct':if(screen==='map'&&mapFailed&&isStageOpen(s,Number(id)))enter(Number(id));break;
    case 'retry-images':render();break;
  }
  save();
}
// Shown as a bubble right above the tapped button, so it never hides the control the learner needs next.
// speaker: a village resident's name turns the toast into a pixel speech bubble over them.
// Click sound per action: undefined plays the default tap, null stays quiet (that action plays its own sound).
const CLICK_SOUND={'relay-pick':null,sound:null,'map-sound':null,enter:null,place:null,notebook:'page','note-page':'page',settings:'page',tool:'page'};
function toast(text,anchor,speaker){if(typeof document.createElement!=='function')return;let t=document.querySelector('#hint-toast');if(!t){t=document.createElement('div');t.id='hint-toast';t.className='hint-toast';t.setAttribute('role','status');document.body.append(t);}t.classList.toggle('speech',!!speaker);if(speaker){const b=document.createElement('b'),p=document.createElement('span');b.textContent=speaker;p.textContent=text;t.replaceChildren(b,p);}else t.textContent=text;const b=anchor?.getBoundingClientRect?.();if(b){const half=t.offsetWidth/2;t.style.left=Math.min(innerWidth-16-half,Math.max(16+half,b.left+b.width/2))+'px';t.style.top=Math.max(72,b.top-10)+'px';}t.classList.remove('show');void t.offsetWidth;t.classList.add('show');}
// A hint stays readable until the learner taps again (no timer that hides it mid-sentence).
const hideToast=()=>document.querySelector('#hint-toast')?.classList.remove('show');document.addEventListener('pointerdown',hideToast,true);if(typeof window.addEventListener==='function')window.addEventListener('resize',()=>{hideToast();fitBubble();});
// Mori's bubble (activity instruction) opens on tap and closes when the learner taps anywhere else.
// The learner's own touch takes over from auto-run (the auto button itself toggles it in act).
// While it waits for an answer, the learner's taps are that answer and do not stop it.
document.addEventListener('pointerdown',e=>{if(autoRun&&!autoRun.waiting&&e.isTrusted&&!e.target.closest?.('[data-action="auto-run"]'))stopAuto();},true);
document.addEventListener('click',e=>{const buddy=document.querySelector('.mission-page .guide-buddy,.commission-page .commission-feedback');if(!buddy)return;if(e.target.closest?.('.buddy-toggle')){buddy.classList.toggle('open');buddy.classList.remove('has-feedback','auto');}else if(!buddy.contains(e.target))buddy.classList.remove('open','auto');});
// First criterion: every tap redraws its panel, so a fast second tap would land on a control the learner never saw. One tap per 350ms.
let firstTapAt=-1e9;
document.addEventListener('click',e=>{const el=e.target.closest('[data-action]');if(!el||el.disabled)return;if(el.getAttribute('aria-disabled')==='true'){toast(el.dataset.why||'아직 누를 수 없어.',el);return;}if(el.dataset.action.startsWith('first-')){if(e.timeStamp-firstTapAt<350)return;firstTapAt=e.timeStamp;}if(CLICK_SOUND[el.dataset.action]!==null)playSound(s.soundEnabled,CLICK_SOUND[el.dataset.action]);act(el.dataset.action,el);});
document.addEventListener('input',e=>{
  if(e.target.id==='sound-volume'){s.soundVolume=Number(e.target.value)/100;e.target.nextElementSibling.textContent=e.target.value+'%';setSoundVolume(s.soundVolume);save();return;}
  if(e.target.id==='music-volume'){s.musicVolume=Number(e.target.value)/100;e.target.nextElementSibling.textContent=e.target.value+'%';setMusicVolume(s.musicVolume);syncMusic();save();return;}
  if(e.target.id==='motion-phase'){const next=Number(e.target.value);stopMotion(false);motionPhase=next;motionPlayer?.seek(next);paintMotion();return;}
  if(e.target.id==='first-reason'){clearActivityProgress();if(firstSortBeat()&&firstSortStep(s)==='reason'){s.firstSort.reason=e.target.value.slice(0,FIRST_REASON_MAX);save();}return;}
  if(e.target.id==='invention-name'){clearActivityProgress();const d=s.designs[round()];d.name=e.target.value.slice(0,24);document.querySelector('#design-title').textContent=d.name||PROBLEMS[d.problem]?.product||'어떤 물건을 만들까?';save();syncWorkshopCue();}});
document.addEventListener('change',e=>{
 if(e.target.id==='invention-name')queueMicrotask(progressWorkshopDesign);

});
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.key!=='Enter')return;
 if(e.target.id==='invention-name'){e.preventDefault();e.target.blur();}
 if(e.target.id==='first-reason'){e.preventDefault();e.target.blur();act('first-reason-done',e.target);}
});
document.addEventListener('focusout',e=>{
 if(e.target.id==='invention-name'&&screen==='mission'&&stage===5&&step===0&&taskReady(s,5,0))progressWorkshopDesign();
});
document.addEventListener('fullscreenchange',paintMotion);
function sketchPoint(e,svg){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return [Math.round(Math.max(0,Math.min(320,p.x))),Math.round(Math.max(0,Math.min(260,p.y)))];}
document.addEventListener('pointerdown',e=>{const surface=e.target.closest?.('#lens-surface');if(surface&&!e.target.closest('[data-action]')){e.preventDefault();lensHands.down(e,{surface});try{surface.setPointerCapture(e.pointerId);}catch{}if(lensHands.lead().id===e.pointerId)moveLens(e,surface);return;}if(e.target.id==='motion-phase')stopMotion(false);if(e.target.id!=='drawing-surface'||!sketching||stage!==5||step%2!==0)return;e.preventDefault();const svg=e.target.closest('svg'),d=s.designs[round()];if(d.strokes.length>=30)return say('선은 30개까지야. 마지막 선을 지우고 다시 그려 줘.');const points=[sketchPoint(e,svg)],line=document.createElementNS('http://www.w3.org/2000/svg','polyline');d.strokes.push(points);line.setAttribute('points',points[0].join(','));svg.querySelector('#sketch-lines').append(line);try{svg.setPointerCapture(e.pointerId);}catch{}sketchHands.down(e,{svg,points,line,strokes:d.strokes});});
document.addEventListener('pointermove',e=>{const lens=lensHands.move(e);if(lens){if(lens===lensHands.lead())moveLens(e,lens.surface);return;}const stroke=sketchHands.move(e);if(!stroke)return;e.preventDefault();if(stroke.points.length<250){stroke.points.push(sketchPoint(e,stroke.svg));stroke.line.setAttribute('points',stroke.points.map(p=>p.join(',')).join(' '));}});
for(const name of ['pointerup','pointercancel'])document.addEventListener(name,e=>{const lens=lensHands.up(e)?.lead;if(lens){const {surface}=lens,list=OBSERVATIONS[surface.dataset.animal],x=Number(surface.style.getPropertyValue('--focus-x')),y=Number(surface.style.getPropertyValue('--focus-y'));focusIndex=list.reduce((best,o,i)=>(o.x-x)**2+(o.y-y)**2<(list[best].x-x)**2+(list[best].y-y)**2?i:best,0);render();}const sketch=sketchHands.up(e);if(sketch){for(const h of sketch.dropped){h.strokes.splice(h.strokes.indexOf(h.points),1);h.line.remove();}save();}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target?.matches?.('[role=button][data-action]')){e.preventDefault();e.target.click();return;}if(dialog.open||screen!=='map'||e.target?.closest?.('input,textarea,select,[contenteditable="true"]'))return;if(e.key==='Escape'&&questOpen){setQuestOpen(false);document.querySelector('[data-action="quest-toggle"]')?.focus();return;}if(questOpen)return;if(e.key==='Enter'&&!e.target?.closest?.('button,a,summary')){e.preventDefault();map?.interact?.();}});
document.addEventListener('error',e=>{if(e.target.tagName!=='IMG'||!e.target.dataset.image)return;e.target.classList.add('image-failed');if(screen==='map'&&e.target.dataset.image==='village-map'&&app.contains(e.target)){showMapFailure();return;}if(!document.querySelector('#asset-warning'))app.insertAdjacentHTML('afterbegin','<p id="asset-warning" role="status">그림을 불러오지 못했어. 연결을 확인하고 <button data-action="retry-images">그림 다시 보기</button>를 눌러 줘.</p>');},true);
document.addEventListener('toggle',e=>{if(e.target.open&&e.target.classList?.contains('forest-extra'))clearActivityProgress();},true);
dialog.addEventListener('close',()=>{if(dialog.open)return;resetNpcDialogue();conceptPlayer?.destroy();conceptPlayer=null;syncMusic();if(!questOpen)map?.resume?.();resumeActivityProgress();});
// map-finale.js announces its dialog: the film there stays muted, so the finale song plays while it is open and the village theme
// returns when it closes. After the cards, the song starts once the collection jingle has rung out; without cards the victory
// jingle (2.4s) rings first and the song stays low under it.
document.addEventListener('map-finale',event=>{
  mapFinale=!!event.detail?.open;finaleSongAt=0;
  if(mapFinale){
   const left=collectionJingleAt+COLLECTION_JINGLE_MS-clock();
   if(left>0&&globalThis.setTimeout){finaleSongAt=clock()+left;setTimeout(syncMusic,left+20);}
   else if(collectionJingleAt===-Infinity&&s.soundEnabled){const release=duckMusic('finale-jingle');if(!globalThis.setTimeout?.(release,2400))release();}
  }
  syncMusic();
});
if(typeof window.addEventListener==='function'){const resize=()=>document.documentElement.style.setProperty('--app-height',(window.visualViewport?.height||window.innerHeight)+'px');window.addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);resize();
  // The on-screen keyboard shrinks the visual viewport: bring the field being typed in back to the middle once it has opened.
  const keepField=()=>{const el=document.activeElement;if(el?.matches?.('textarea,input[type=text],input:not([type])'))setTimeout(()=>el.scrollIntoView?.({block:'center',behavior:'smooth'}),250);};
  document.addEventListener('focusin',keepField);window.visualViewport?.addEventListener('resize',keepField);document.addEventListener('visibilitychange',()=>{if(document.hidden){clearActivityProgress();stopMotion(false);storyPlayer?.pause();silence();}else resumeActivityProgress();});}
// Browser back (2026-11-21): every page move adds a browser entry, and the back button walks the in-app history
// (activity → map → home) instead of leaving the app; an open window closes first. From home it leaves as usual.
// Records are untouched: this only changes which page is shown.
function routeNow(){return {screen,stage:['mission','reward','commission'].includes(screen)?stage:null,step:screen==='mission'?step:null,commissionIndex:screen==='commission'?commissionIndex:null};}
function visitRoute(route){if(navigation.visit(route)&&!fromBrowser&&pageHistory){browserDepth++;pageHistory.pushState({...pageHistory.state,appDepth:browserDepth},'');}}
if(pageHistory&&typeof window.addEventListener==='function')window.addEventListener('popstate',event=>{
  const to=event.state?.appDepth||0;
  if(to>browserDepth){browserDepth=to;return;}// forward: keep the page as it is
  browserDepth=to;fromBrowser=true;
  try{
    if(dialog.open){dialog.close();if(screen!=='home'){browserDepth++;pageHistory.pushState({...pageHistory.state,appDepth:browserDepth},'');}return;}
    if(!back({skipStory:true})&&screen!=='home'){go(screen==='map'?'home':'map');navigation.reset(routeNow());}
    // Back on home: drop any entries left over (after a reload or a reset) so the next back leaves the page.
    if(screen==='home'&&browserDepth>0){navigation.reset(routeNow());const d=browserDepth;browserDepth=0;pageHistory.go(-d);}
  }finally{fromBrowser=false;}
});
refusePan(app);
enableDrag(app,(card,zone)=>{if(card.commissionIndex!==zone.commissionIndex)return;const {action,dataset}=dropData(card,zone);if(zone.commissionIndex!==undefined)dataset.commissionIndex=zone.commissionIndex;dropCard(action,dataset);});
if(action==='intro-finished'||action==='map'){
 visitRoute({screen:'home',stage:null,step:null,commissionIndex:null});
 if(action==='intro-finished'){s.introSeen=true;visitRoute({screen:'intro',stage:null,step:null,commissionIndex:null});}
 go('map');
}
else if(action==='resume'){visitRoute({screen:'home',stage:null,step:null,commissionIndex:null});start();}
else{render();if(action==='settings')settings();}
}
