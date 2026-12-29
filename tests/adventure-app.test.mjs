import {mountBroadcastAudio} from '../src/broadcast-audio.js';
import * as researchReport from '../src/research-report.js';
import * as recordStorage from '../src/record-storage.js';
import * as studioModel from '../src/studio.js';
import * as studioRuntime from '../src/studio-runtime.js';
import * as motionVideo from '../src/motion-video.js';
import * as choiceLock from '../src/choice-lock.js';
import * as flashlight from '../src/flashlight.js';
import * as storyPlayer from '../src/story-player.js';
import * as campaign from '../src/campaign.js';
import * as linkCourse from '../src/link-course.js';
import * as relayRules from '../src/relay.js';
import {activityView} from '../src/mission-views.js';
import {campaignFixture} from './fixtures/campaign-state.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as inquiry from '../src/inquiry.js';
import * as inquiryViews from '../src/inquiry-views.js';
import * as model from '../src/expedition.js';
import * as presentation from '../src/presentation.js';
import * as shell from '../src/shell-views.js';
import {createNavigation} from '../src/navigation.js';
import * as drag from '../src/drag.js';
import * as conceptVideo from '../src/concept-video.js';
import * as concepts from '../src/concepts.js';
import {npcDialogue} from '../src/npc-dialogue.js';

const source=readFileSync(new URL('../src/adventure-app.js',import.meta.url),'utf8').replace(/^import .*;\r?\n/gm,'')
  .split('export function openFromLanding(action){')[1].replace(/}\s*$/,'')
  .replace('let villageFactory=null','let villageFactory=createVillage');
function appHarness({fail=false,motion=false,three=false,storedRecord=null,clock=false}={}){
  let stored=storedRecord,warning=null,writeFailure=fail,exported=null;const music=[],ducks=[],stops=[];
  const listeners=new Map(),heading={textContent:''},status={textContent:''},announcer={textContent:''},link={href:''},quest={innerHTML:'',inert:true},travel={textContent:''};
  const app={_html:'',get innerHTML(){return this._html;},set innerHTML(v){this._html=v;warning=null;},querySelectorAll(){return [];},insertAdjacentHTML(_,text){warning={text,remove(){warning=null;}};}};
  const dialog={open:false,innerHTML:'',classList:{add(){},remove(){}},querySelector(){return null;},showModal(){this.open=true;},close(){this.open=false;const cb=this.onFilmClose;this.onFilmClose=null;cb?.();},addEventListener(name,cb,opts){if(name==='close'&&opts?.once)this.onFilmClose=cb;}};
  const slider={id:'motion-phase',value:0},motionParts={'.motion-model':{outerHTML:''},'.motion-caption':{textContent:''},'[data-action="motion-play"]':{textContent:''},'#motion-phase':slider};
  const motionHost={dataset:{motion:'rabbit'},querySelector:s=>motionParts[s],querySelectorAll:()=>[]};
  const document={activeElement:null,addEventListener(n,fn){listeners.set(n,fn);},querySelectorAll(){return [];},querySelector(selector){if(selector==='.motion-observer')return motion?motionHost:null;return {'#app':app,'#dialog':dialog,'.save-label':status,'#main':{focus(){}},'#announcer':announcer,'#design-title':heading,'#report-download':link,'#trail-world':{},'#quest-panel':quest,'#travel-text':travel}[selector]||(selector==='#storage-warning'?warning:null);}};
  const timers=new Map();let timerId=0;
  const clockTools=clock?{setTimeout(fn){timers.set(++timerId,fn);return timerId;},clearTimeout(id){timers.delete(id);}}:{};
  const context=vm.createContext({action:undefined,...clockTools,...choiceLock,mountBroadcastAudio,...recordStorage,...flashlight,...studioModel,...studioRuntime,...researchReport,...storyPlayer,...motionVideo,...campaign,...linkCourse,...relayRules,RELAY_TITLE:'세 곳 이어달리기',KEYS:undefined,LINK_KEYS:linkCourse.KEYS,...inquiry,...inquiryViews,...model,...presentation,...shell,...drag,...conceptVideo,...concepts,npcDialogue,mountNpcVoice(){return ()=>{};},installPopupVoice(){},createNavigation,document,Blob,createTrailMap(){return {destroy(){},move(){}};},createVillage(){return {destroy(){},move(){}};},can3d(){return three;},disable3d(){},warm3d(){},mount3d(){return {attach(){},call(){},destroy(){}};},playSound(){},preloadSounds(){},ENCOUNTER_SOUNDS:[],encounterSound(){return null;},REWARD_SOUNDS:[],STAGE_OPEN_SOUNDS:[],musicDucked(){return false;},bindRewardSound(){},rewardSlotsHtml(hits){return `<button data-reward-album data-owned="${Object.keys(hits??{}).filter(id=>hits[id]===3).join(' ')}"></button>`;},awardRewardCard(){},newRewardCards(){return [];},silence(){},playMusic(key){music.push(key);},stopMusic(now){stops.push('music:'+!!now);},duckMusic(label){ducks.push(label);return ()=>ducks.push('-'+label);},stopLine(){stops.push('line');},setMusicVolume(){},setMusicCalm(){},setSoundVolume(){},window:{scrollTo(){}},URL:{createObjectURL(b){exported=b;return 'blob:test';},revokeObjectURL(){}},localStorage:{getItem(){return stored;},setItem(_,v){if(writeFailure)throw new Error('quota');stored=v;}}});
  const run=code=>vm.runInContext(code,context);run(source);
  return {run,app,dialog,ducks,stops,emit(name,event){listeners.get(name)(event);},flushTimers(){const pending=[...timers.values()];timers.clear();for(const fn of pending)fn();},music,status,announcer,slider,inputControl(target){listeners.get('input')({target});},changeControl(target){listeners.get('change')({target});},get warning(){return warning;},get saved(){return stored;},get exported(){return exported;},setFail(v){writeFailure=v;},input(value){listeners.get('input')({target:{id:'invention-name',value}});}};
}

test('current controller reports storage failure immediately and recovers without losing progress',()=>{
  const a=appHarness({fail:true});assert.equal(a.run('storageOK'),false);assert.match(a.warning.text,/role="alert"/);assert.match(a.status.textContent,/저장/);a.run("s.observed.push('frog-eye');render()");assert.ok(a.warning);a.setFail(false);a.run('save()');assert.equal(a.warning,null);assert.deepEqual(JSON.parse(a.saved).observed,['frog-eye']);
});

test('opening and navigating the real controller never overwrites a corrupt or future original',()=>{
 for(const raw of ['{손상된 원본',JSON.stringify({version:99,record:'원본'})]){
  const a=appHarness({storedRecord:raw});assert.equal(a.saved,raw);assert.ok(a.warning);
  a.run("settings();go('map');go('home');render();save()");assert.equal(a.saved,raw);assert.equal(a.dialog.open,false);assert.ok(a.warning);
 }
});

test('an explicit reset that cannot save retains the work and opens preservation help',()=>{
 const original=model.freshExpedition();original.observed=['frog-eye'];const a=appHarness({storedRecord:JSON.stringify(original)});a.setFail(true);
 a.run("act('reset-confirm',{dataset:{}})");assert.equal(a.run('s.observed.length'),1);
 a.run("act('reset',{dataset:{}})");assert.equal(a.run('s.observed.length'),1);assert.match(a.dialog.innerHTML,/기록 보존|백업/);assert.deepEqual(JSON.parse(a.saved).observed,['frog-eye']);
});

test('first visit shows the intro and replay preserves a saved observation',()=>{
 const a=appHarness();a.run('start()');assert.equal(a.run('screen'),'intro');assert.match(a.app.innerHTML,/story-video/);assert.match(a.app.innerHTML,/건너뛰기/);
 a.run("act('story-skip',{dataset:{}})");assert.equal(a.run('screen'),'map');assert.equal(a.run('s.introSeen'),true);
 a.run("s.observed=['frog-skin'];save();act('story-intro',{dataset:{}});finishStory()");assert.equal(a.run('screen'),'map');assert.deepEqual(JSON.parse(a.saved).observed,['frog-skin']);
});
test('the live controller returns home and resumes the first unfinished observation',()=>{
 const a=appHarness();a.run("s.observed=['frog-skin'];s.introSeen=true;save();go('home')");
 assert.match(a.app.innerHTML,/이어서 탐험하기/);
 a.run('start()');assert.equal(a.run('screen'),'mission');assert.equal(a.run('stage'),1);assert.equal(a.run('step'),0);
 assert.deepEqual(JSON.parse(a.saved).observed,['frog-skin']);assert.deepEqual(JSON.parse(a.saved).activities,[]);
});
test('outro is locked before completion and opens the personal gallery when finished',()=>{
 const a=appHarness();a.run("act('story-outro',{dataset:{}})");assert.equal(a.run('screen'),'home');a.run("s=restoreExpedition("+JSON.stringify(JSON.stringify(campaignFixture()))+");s.campaign=freshCampaign([1,2,3,4,5]);act('story-outro',{dataset:{}})");assert.equal(a.run('screen'),'outro');a.run('finishStory()');assert.equal(a.run('screen'),'gallery');assert.equal(a.run('restoredPlaces(s).length'),5);
});

test('achievement card slots sit just before the map sound switch and only on the map',()=>{
 const a=appHarness();a.run("s.introSeen=true;s.mapEncounters={stamp:3,label:2};go('map')");
 assert.match(a.app.innerHTML,/<nav class="hud-right"[^>]*><button data-reward-album data-owned="stamp"><\/button><button[^>]*data-action="map-sound"/);
 a.run("go('home')");assert.doesNotMatch(a.app.innerHTML,/data-reward-album/);
});
test('the left corner shows home, back and map in that order, with no map button on the map or the start screen',()=>{
 const a=appHarness(),left=/<nav class="hud-left"[^>]*><button[^>]*data-action="home"[^>]*>.*?<\/button><button[^>]*data-action="nav-back"[^>]*>.*?<\/button><button[^>]*data-action="map"[^>]*aria-label="마을 지도로 가기"/;
 a.run("s.introSeen=true;save();go('map')");assert.match(a.app.innerHTML,/class="hud-left"/);assert.doesNotMatch(a.app.innerHTML,/hud-btn[^>]*data-action="map"|data-action="map"[^>]*hud-btn/);
 a.run('enter(1)');assert.equal(a.run('screen'),'mission');assert.match(a.app.innerHTML,left);
 a.run("act('map',{dataset:{}})");assert.equal(a.run('screen'),'map');
 a.run("go('home')");assert.doesNotMatch(a.app.innerHTML,/class="hud-left"/);
});
test('the village overview unlocks only after all five places are restored, including resident requests',()=>{
 const a=appHarness();a.run('s.adminUnlocked=true;go("map");act("map-overview",{dataset:{}})');
 assert.equal(a.run('mapOverview'),false);assert.doesNotMatch(a.app.innerHTML,/map-complete-banner|data-action="map-overview"/);
 a.run('s=restoreExpedition('+JSON.stringify(JSON.stringify(campaignFixture()))+');go("map");act("map-overview",{dataset:{}})');
 assert.equal(a.run('s.completed.length'),5);assert.equal(a.run('restoredPlaces(s).length'),1);assert.equal(a.run('mapOverview'),false);
 a.run('s.campaign=freshCampaign([1,2,3,4]);go("map")');assert.equal(a.run('mapOverview'),false);
 a.run('s.campaign=freshCampaign([1,2,3,4,5]);stage=5;go("reward")');
 assert.match(a.app.innerHTML,/data-action="story-outro"[^>]*>전시관 문 열기 영상 보기/,'revisiting the last reward still offers the finale video');assert.match(a.app.innerHTML,/data-action="map"[^>]*>복구된 마을 먼저 보기/);
 a.run('act("map",{dataset:{}})');assert.equal(a.run('screen'),'map');assert.equal(a.run('mapOverview'),true);assert.match(a.app.innerHTML,/중앙 코어 점등/);
 assert.doesNotMatch(a.app.innerHTML,/class="map-direction"/);
 a.run('act("story-outro",{dataset:{}});finishStory()');assert.equal(a.run('screen'),'gallery');
});

test('walking after the finale preserves the saved map position and stages remain revisitable',()=>{
 const a=appHarness();a.run('s=restoreExpedition('+JSON.stringify(JSON.stringify(campaignFixture()))+');s.campaign=freshCampaign([1,2,3,4,5]);s.mapPosition="3";go("map")');
 const before=JSON.parse(a.saved);
 a.run('act("map-explore",{dataset:{}})');assert.equal(a.run('mapOverview'),false);assert.match(a.app.innerHTML,/class="map-direction"/);assert.match(a.app.innerHTML,/data-action="map-overview"/);
 a.run('act("map-overview",{dataset:{}})');assert.equal(a.run('mapOverview'),true);assert.deepEqual(JSON.parse(a.saved),before);
 a.run('selectMap(2)');assert.equal(a.run('mapOverview'),false);assert.equal(a.run('selectedStage'),2);assert.equal(a.run('autoEnter'),true);assert.equal(a.run('s.mapPosition'),'3');
});
test('current reset clears all new records and previous completed routes',()=>{
  const a=appHarness();a.run("s.adminUnlocked=true;s.activities=STAGES.flatMap(t=>[0,1,2,3].map(n=>`${t.id}-${n}`));s.completed=[1,2,3,4,5];stage=5;step=3;go('ending');act('reset',{dataset:{}})");assert.equal(a.run('screen'),'home');assert.equal(a.run('navigation.canGoBack'),false);assert.equal(a.run('s.activities.length'),0);assert.equal(a.run('s.completed.length'),0);assert.equal(a.run('s.adminUnlocked'),false);assert.equal(a.run('stage'),1);
});
test('current preview unlock grants access without completing activities or granting tools',()=>{
  const a=appHarness();a.run("act('admin',{dataset:{}})");assert.equal(a.run('s.adminUnlocked'),true);assert.equal(a.run('s.activities.length'),0);assert.equal(a.run('availableTools(s).length'),0);a.run("dialog.close();enter(4);act('advance',{dataset:{}})");assert.equal(a.run('step'),0);assert.equal(a.run('s.activities.length'),0);
});

test('teacher preview never writes answers or completions to the student save and restores it on exit',()=>{
 const a=appHarness();a.run("s.observed=['frog-eye'];s.activities=['1-0'];save()");const before=JSON.parse(a.saved);
 a.run("act('admin',{dataset:{}});s.observed.push('crab-eye');s.activities.push('1-1');s.completed.push(1);s.stage=5;save()");
 assert.equal(a.run('s.adminUnlocked'),true);assert.deepEqual(JSON.parse(a.saved),before);
 assert.equal(model.restoreExpedition(a.saved).adminUnlocked,false);
 a.run("act('preview-end',{dataset:{}})");
 assert.equal(a.run('screen'),'map');assert.equal(a.run('s.adminUnlocked'),false);
 assert.deepEqual(Array.from(a.run('s.observed')),before.observed);assert.deepEqual(Array.from(a.run('s.activities')),before.activities);assert.deepEqual(Array.from(a.run('s.completed')),before.completed);
 assert.deepEqual(JSON.parse(a.saved),before);
});

test('locked map selection stops pending entry and points to the actual next unfinished place',()=>{
 const a=appHarness();a.run("go('map');selectMap(1);selectMap(5)");
 assert.equal(a.run('autoEnter'),false);assert.equal(a.dialog.open,true);
 assert.match(a.dialog.innerHTML,/아직 들어갈 수 없어요 · 발명의 공방/);
 assert.match(a.dialog.innerHTML,/관찰의 숲으로 가기/);assert.equal(a.run('screen'),'map');
 a.run("act('locked-next',{dataset:{id:'1'}})");assert.equal(a.dialog.open,false);assert.equal(a.run('selectedStage'),1);assert.equal(a.run('autoEnter'),true);
});
test('a walk cut short by a locked place drops its "on the way" line',()=>{
 const a=appHarness();a.run("go('map');selectMap(1)");assert.match(a.run("document.querySelector('#travel-text').textContent"),/관찰의 숲으로 가는 중/);
 a.run('selectMap(5)');assert.doesNotMatch(a.run("document.querySelector('#travel-text').textContent"),/가는 중/);assert.equal(a.run('arrived'),false);
});
test('the diary escapes learner writing, keeps both draft inventions and offers no TXT export',()=>{
  const a=appHarness();a.run("s.adminUnlocked=true;stage=5;step=0;s.designs[0].problem='swim';s.designs[1].problem='warm';s.designs[1].name='포근 외투';screen='mission';render()");a.input('<script>alert(1)</script>');a.run('render()');assert.ok(!a.app.innerHTML.includes('<script>alert'));a.run('download()');assert.ok(!a.dialog.innerHTML.includes('<script>alert'));assert.equal(a.exported,null);assert.match(a.dialog.innerHTML,/포근 외투/);assert.match(a.dialog.innerHTML,/만들고 있는/);assert.match(a.dialog.innerHTML,/&lt;script&gt;/);assert.doesNotMatch(a.dialog.innerHTML,/TXT|report-download|textarea/);
});

test('finishing the workshop design shows its concept film once and lands on the drawing studio',()=>{
 const a=appHarness();a.run("s.adminUnlocked=true;enter(5);act('design-choice',{dataset:{key:'feature',value:'web'}});act('design-part',{dataset:{key:'toe',value:'wide'}});s.designs[0].name='내 수영 오리발';act('advance',{dataset:{}})");
 // Item 4: the pond channel shows first, on the design page, where the sentence check used to be.
 assert.equal(a.run('step'),0);assert.match(a.app.innerHTML,/연못 물길 시험/);assert.match(a.app.innerHTML,/끝까지 힘차게 나아갔어/);assert.equal(a.dialog.open,false);
 a.run("act('swim-continue',{dataset:{}})");
 assert.equal(a.run('step'),2);assert.deepEqual([...a.run("s.activities.filter(id=>id.startsWith('5-'))")],['5-0','5-1']);
 assert.equal(a.dialog.open,true);assert.match(a.dialog.innerHTML,/물갈퀴와 오리발이 물을 미는 방법/);assert.match(a.dialog.innerHTML,/data-concept="webbed-foot"/);
 assert.equal(a.run('s.records.designs[0].structure'),'wide');assert.equal(model.restoreExpedition(a.saved).records.designs[0].structure,'wide','the kept invention survives a reload without lab trials');
 a.run("act('close-dialog',{dataset:{}})");assert.equal(a.dialog.open,false);assert.match(a.app.innerHTML,/data-studio="drawing"/);
 assert.doesNotMatch(a.app.innerHTML,/experiment-lab|data-action="(?:experiment-run|lab-summary|prediction)"|studio-shape-tools|도형으로 만들기/);
 a.run("act('previous',{dataset:{}})");assert.equal(a.run('step'),0,'the studio steps back to the design');
 a.run("act('advance',{dataset:{}})");assert.equal(a.run('step'),2);assert.equal(a.dialog.open,false,'the film opens on its own only the first time');assert.equal(a.run("s.activities.filter(id=>id.startsWith('5-')).length"),2);
});
test('a workshop design that does not fit stays on the design page and points at what to change',()=>{
 const a=appHarness();a.run("s.adminUnlocked=true;enter(5);act('design-choice',{dataset:{key:'feature',value:'web'}});act('design-part',{dataset:{key:'toe',value:'layer'}});s.designs[0].name='내 수영 오리발';act('advance',{dataset:{}})");
 // Item 4: a part that does not fit still swims, stops short, and the water says why (never the answer).
 assert.equal(a.run('step'),0);assert.equal(a.dialog.open,false);assert.match(a.app.innerHTML,/조금 가다 멈췄어\. 여러 겹은 물을 머금어/);assert.doesNotMatch(a.app.innerHTML.split('swim-test')[1],/coat\.webp/,'the lane shows the shoe being built, not another product');assert.doesNotMatch(a.app.innerHTML,/swim-continue/);assert.ok(!a.run("s.activities.includes('5-1')"));
 assert.doesNotMatch(a.app.innerHTML.split('mission-footer')[1],/data-action="(next|advance)"/,'while the lane is open its retry button is the only next step');a.run("act('swim-retry',{dataset:{}})");assert.equal(a.run('feedback.good'),false);assert.match(a.run('feedback.text'),/물을 뒤로 밀지 못해/);assert.doesNotMatch(a.app.innerHTML,/연못 물길 시험/);
 a.run("act('design-part',{dataset:{key:'toe',value:'wide'}});act('advance',{dataset:{}})");assert.equal(a.run('step'),0);assert.match(a.app.innerHTML,/<small>전<\/small>/);assert.match(a.app.innerHTML,/<small>후<\/small>/);
 a.run("act('swim-continue',{dataset:{}})");assert.equal(a.run('step'),2);
});
test('investigation uses collected clues directly and a wrong animal can be changed immediately',()=>{
 const a=appHarness({clock:true});a.run("s.adminUnlocked=true;enter(4)");
 a.run("act('flashlight-clue',{dataset:{value:'0'}});act('flashlight-clue',{dataset:{value:'1'}})");
 assert.equal(a.dialog.open,false);assert.deepEqual([...a.run('s.cases[0].opened')],['place','cover']);
 assert.match(a.app.innerHTML,/data-action="case-animal"/);
 assert.doesNotMatch(a.app.innerHTML,/data-action="case-ground"|data-action="case-compare"/);
 a.run("act('case-animal',{dataset:{id:'frog'}})");a.flushTimers();
 assert.equal(a.run('step'),0);assert.equal(a.dialog.open,false);assert.match(a.run('feedback.text'),/단서와 맞지 않아/);
 // 2026-12-26: the animals stay locked until the clue named in the hint is looked at again.
 a.run("act('flashlight-clue',{dataset:{value:String(CASES[0].clues.indexOf(s.cases[0].opened.map(x=>clueOf(CASES[0],x)).find(k=>!k.fits.includes('frog'))))}});dialog.close()");
 a.run("act('case-animal',{dataset:{id:'duck'}})");a.flushTimers();
 assert.equal(a.run('step'),1);assert.deepEqual([...a.run('s.cases[0].grounds')],['place','cover']);
 assert.deepEqual(JSON.parse(a.run('JSON.stringify(s.cases[0].excluded)')),{});
});

test('a correct animal still needs two distinguishing discovered clues',()=>{
 const a=appHarness({clock:true});a.run("s.adminUnlocked=true;enter(4);act('flashlight-clue',{dataset:{value:'1'}});act('flashlight-clue',{dataset:{value:'3'}});act('case-animal',{dataset:{id:'duck'}})");
 a.flushTimers();assert.equal(a.run('step'),0);assert.match(a.run('feedback.text'),/다른 특징/);
 a.run("act('flashlight-clue',{dataset:{value:'0'}})");a.flushTimers();
 assert.equal(a.run('step'),1);assert.equal(a.dialog.open,false);
});

test('one clue tap records it and a repeat tap only reviews the saved clue',()=>{
 const a=appHarness();a.run("s.adminUnlocked=true;enter(4);act('flashlight-clue',{dataset:{value:'1'}})");
 assert.deepEqual([...a.run('s.cases[0].opened')],['cover']);assert.equal(a.dialog.open,false);
 a.run("act('flashlight-clue',{dataset:{value:'1'}})");
 assert.match(a.dialog.innerHTML,/몸이 깃털로 덮여 있어/);assert.deepEqual([...a.run('s.cases[0].opened')],['cover']);
 assert.doesNotMatch(a.dialog.innerHTML,/data-action="flashlight-collect"/);
});

test('motion range keeps the newly entered value when stopping playback repaints the same slider',()=>{const a=appHarness({motion:true});a.run('motionPhase=0');a.slider.value=68;a.inputControl(a.slider);assert.equal(a.run('motionPhase'),68);assert.equal(a.slider.value,68);});

test('finishing a video seek keeps the decoded player and its playback permission to take a photo',()=>{
 const a=appHarness({motion:true});a.run('motionPlayer={viewed:true,ready:true,pause(){},seek(){}}');
 a.slider.value=10;a.inputControl(a.slider);a.changeControl(a.slider);
 assert.equal(a.run('motionPlayer.viewed'),true);assert.equal(a.run('motionPlayer.ready'),true);assert.equal(a.run('motionPhase'),10);
});
test('a save resting on the removed shape lab moves on to the studio, or back to a design that still needs fixing',()=>{
 const state=campaignFixture();state.activities=state.activities.filter(id=>!['5-1','5-2','5-3'].includes(id));state.completed=[1,2,3,4];state.step[5]=1;state.records.designs=[null,null];state.studio=null;state.studioRecord=null;state.adminUnlocked=true;
 const a=appHarness({storedRecord:JSON.stringify(state)});a.run('s.adminUnlocked=true;enter(5)');assert.equal(a.run('step'),2);assert.ok(a.run("s.activities.includes('5-1')"));assert.match(a.app.innerHTML,/data-studio="drawing"/);
 state.designs[0].structure='layer';const b=appHarness({storedRecord:JSON.stringify(state)});b.run('s.adminUnlocked=true;enter(5)');assert.equal(b.run('step'),0);assert.ok(!b.run("s.activities.includes('5-1')"));
});
test('finishing an activity shows the next instruction and replay keeps a single completion',()=>{
  const a=appHarness();a.run("s.observed=['frog-eye','frog-leg','frog-skin','crab-eye','crab-leg','crab-shell'];enter(1);advance()");
  assert.equal(a.run('step'),1);assert.equal(a.run('feedback'),null);assert.match(a.app.innerHTML,/같은 점과 다른 점을 하나씩/);assert.equal(JSON.parse(a.saved).activities.length,1);
  a.run('previous();advance()');assert.equal(a.run('step'),1);assert.equal(a.run('feedback'),null);assert.equal(JSON.parse(a.saved).activities.length,1);
});
test('drag cards and tap pick → place both fill gates, slots and the chain; wrong-kind cards bounce back',()=>{const a=appHarness();
  a.run("s.adminUnlocked=true;enter(2);act('pick',{dataset:{ref:'sort-bat',id:'bat'}});act('place',{dataset:{dropAction:'sort',zone:'yes'}})");assert.equal(a.run('s.sorts[0].bat'),'yes');assert.equal(a.run('picked'),null);
  a.run("act(dropData({id:'bat'},{dropAction:'sort',zone:'pool'}).action,{dataset:dropData({id:'bat'},{dropAction:'sort',zone:'pool'}).dataset})");assert.equal(a.run('s.sorts[0].bat'),undefined,'dragging back to the tray removes it');
  a.run("enter(1);step=1;act('compare',{dataset:{key:'common',value:'common-eyes'}});act('compare',{dataset:{key:'difference',value:'common-eyes'}})");assert.equal(a.run('s.compares[0].common'),undefined,'a card sits in one slot only');assert.equal(a.run('s.compares[0].difference'),'common-eyes');
  a.run("enter(3);act('link',{dataset:{id:'frog',key:'environment',value:'web',kind:'body'}})");assert.equal(a.run('s.links.frog.environment'),undefined);assert.match(a.run('feedback.text'),/사는 곳/);
});
test('a pin on the 3D specimen focuses that part without recording it; a wrong part only hints',()=>{
  const a=appHarness();a.run("enter(1)");const o=a.run("opts3d('scanner')");
  assert.equal(o.animal,'frog');assert.deepEqual(o.parts,['눈','뒷다리','몸 표면']);assert.deepEqual(o.pinned,[]);
  o.onPick(1);assert.equal(a.run('focusIndex'),1);assert.equal(a.run("pinned.has('frog-leg')"),true);assert.deepEqual(a.run('s.observed'),[]);
  assert.deepEqual(a.run("opts3d('scanner').pinned"),[1]);
  a.run("act('observe',{dataset:{id:'frog-leg',value:'right'}})");assert.deepEqual(a.run('s.observed'),['frog-leg']);assert.deepEqual(a.run("opts3d('scanner').found"),[1]);
  a.run("act('animal-tab',{dataset:{id:'crab'}})");assert.equal(a.run("opts3d('scanner').animal"),'crab');
});
test('finding an animal in the 3D dome records the discovery and opens its motion notes',()=>{
  const a=appHarness();a.run("s.adminUnlocked=true;enter(3)");const o=a.run("opts3d('dome')");
  assert.deepEqual([...o.zones],['forest','pond','coast','dry','cold']);assert.deepEqual([...o.extras.map(x=>x.animal)],['camel','penguin']);assert.deepEqual([...o.targets.map(t=>t.animal)],['rabbit','frog','marine']);assert.equal(o.active,'forest');
  o.onFind('pond-frog');assert.deepEqual([...a.run('s.discovered')],['forest-rabbit','pond-frog']);assert.equal(a.run('activeHabitat'),'pond');
  assert.equal(a.run("opts3d('dome').targets[1].found"),true);
  a.run("act('motion-predict',{dataset:{id:'frog',value:'other'}});act('motion-frame',{dataset:{value:'34'}});act('motion-capture',{dataset:{id:'frog'}})");assert.equal(a.run('s.inquiry.motion.frog'),1);
});
test('extra dome animals open their own optional videos without changing the required activity',()=>{
  const a=appHarness({three:true});a.run("s.adminUnlocked=true;enter(3)");const before=a.run('JSON.stringify(s)');
  a.run("opts3d('dome').onLook('dry')");assert.equal(a.run('activeHabitat'),'dry');assert.equal(a.run("looked.has('dry')"),true);
  assert.equal(a.run('JSON.stringify(s)'),before,'looking records nothing');assert.equal(a.run('claimTask(s,3,0).ok'),false);
  assert.doesNotMatch(a.app.innerHTML,/넓적한 발바닥으로/,'the body part waits for a prediction');assert.match(a.app.innerHTML,/건조한 곳에서 낙타가 움직이고 있어/);assert.match(a.app.innerHTML,/data-motion="camel"/);
  a.run("act('motion-predict',{dataset:{id:'camel',value:'other'}})");assert.doesNotMatch(a.app.innerHTML,/낙타가 넓적한 발바닥/,'a prediction alone does not reveal the answer before the clip');assert.doesNotMatch(a.app.innerHTML,/data-motion="rabbit"/);
  a.run("act('habitat',{dataset:{id:'cold'}})");assert.equal(a.run('activeHabitat'),'cold');a.run("opts3d('dome').onLook('cold')");assert.match(a.app.innerHTML,/data-motion="penguin"/);assert.match(a.app.innerHTML,/추가 관찰/);
  const flat=appHarness(),flatBefore=flat.run("s.adminUnlocked=true;enter(3);JSON.stringify(s)");flat.run("act('habitat',{dataset:{id:'cold'}})");assert.equal(flat.run('activeHabitat'),'cold','without 3D the extra zones are still tabs');assert.match(flat.app.innerHTML,/data-action="dome-look" data-id="cold"/);
  flat.run("act('dome-look',{dataset:{id:'cold'}})");assert.match(flat.app.innerHTML,/data-motion="penguin"/);assert.equal(flat.run('JSON.stringify(s)'),flatBefore,'looking in 2D records nothing either');
});

test('forest completion offers optional commissions whose reply atomically saves both records',()=>{
 // Without the duck wing record the second card is not pre-answered, so both parts are still asked.
 const fx=campaignFixture();fx.observed=fx.observed.filter(id=>id!=='duck-wing');
 const a=appHarness();a.run('s='+JSON.stringify(fx)+';stage=1;step=7;screen="mission";advance()');assert.equal(a.run('screen'),'reward');assert.equal(a.dialog.open,true);assert.match(a.app.innerHTML,/전시 설명판 더 만들어 보기 · 선택/);a.run("act('commission-open',{dataset:{id:'1'}})");assert.equal(a.dialog.open,true);
 a.run("act('close-dialog',{dataset:{}})");assert.equal(a.dialog.open,false);assert.equal(a.run('screen'),'reward');
 a.run("act('commission-open',{dataset:{id:'1'}});act('commission-accept',{dataset:{id:'1'}})");assert.equal(a.run('screen'),'commission');assert.equal(a.dialog.open,false);
 for(const [key,value]of Object.entries({'frog-label':'bare','frog-proof':'skin','crab-label':'claw','crab-proof':'legs'}))a.run(`act('commission-choice',{dataset:${JSON.stringify({key,value,commissionIndex:'0'})}})`);
 a.run("act('commission-submit',{dataset:{}})");assert.equal(a.run('screen'),'commission');assert.equal(a.run('campaignDone(s,1,0)'),false);
 for(const [key,value]of Object.entries({duck:'feather',rabbit:'fur',same:'legs'}))a.run(`act('commission-choice',{dataset:${JSON.stringify({key,value,commissionIndex:'1'})}})`);
 a.run("act('commission-submit',{dataset:{}})");assert.equal(a.run('screen'),'commission','the reply leads straight into the last challenge');assert.equal(a.run('commissionIndex'),2);assert.deepEqual([...a.run('restoredPlaces(s)')],[1]);
 a.run("for(const r of missionRows(s,1,2,campaignDraft(s,1,2)))act('commission-choice',{dataset:{key:r.key,value:String(r.answer),commissionIndex:'2'}});act('commission-submit',{dataset:{}})");assert.equal(a.run('screen'),'reward');assert.equal(a.run('s.activities.length'),25);assert.match(a.app.innerHTML,/연구원 소라의 답장/);
 a.run("act('map',{dataset:{}})");assert.equal(a.run('selectedStage'),2);a.run("act('gallery',{dataset:{}})");assert.match(a.app.innerHTML,/주민의 부탁 1\/5/);assert.ok(!a.app.innerHTML.includes('발명과 탐험 인증서'));
});

test('commission tap placement, evidence, reload, navigation and reset preserve their own state',()=>{
 const a=appHarness();a.run('s='+JSON.stringify(campaignFixture())+";chooseCommission(s,2,0,'reason','wings');claimCommission(s,2,0);openCommission(2,1);chooseCommission(s,2,1,'criterion','legs')");
 a.run("act('pick',{dataset:{ref:'arrival-hen',id:'hen'}});act('place',{dataset:{dropAction:'commission-sort',zone:'yes'}})");assert.equal(a.run("campaignDraft(s,2,1).answers.hen"),'yes');assert.equal(a.run('picked'),null);
 a.run("act('commission-evidence',{dataset:{}})");assert.equal(a.run('evidenceOpen'),true);assert.equal(a.run('campaignDraft(s,2,1).usedTool'),true);
 a.run("s=restoreExpedition(JSON.stringify(s));go('gallery');back()");assert.equal(a.run('screen'),'commission');assert.equal(a.run('stage'),2);assert.equal(a.run('commissionIndex'),1);assert.equal(a.run('campaignDraft(s,2,1).answers.hen'),'yes');
 a.run("act('reset',{dataset:{}})");assert.equal(a.run('Object.keys(s.campaign.records).length'),0);assert.equal(a.run('Object.keys(s.campaign.drafts).length'),0);assert.equal(a.run('commissionIndex'),0);
});

test('combined request tap placements retain their part scope and cannot cross into another part',()=>{
 const a=appHarness();a.run('s='+JSON.stringify(campaignFixture())+";openCommission(2,0);act('commission-choice',{dataset:{commissionIndex:'1',key:'criterion',value:'legs'}})");
 a.run("act('pick',{dataset:{ref:'arrival-hen',id:'hen',commissionIndex:'1'}});act('place',{dataset:{commissionIndex:'1',dropAction:'commission-sort',zone:'yes'}})");
 assert.equal(a.run("campaignDraft(s,2,1).answers.hen"),'yes');assert.equal(a.run("campaignDraft(s,2,0).answers.hen"),undefined);
 a.run("toast=()=>{};act('pick',{dataset:{ref:'arrival-bat',id:'bat',commissionIndex:'1'}});act('place',{dataset:{commissionIndex:'0',dropAction:'commission-sort',zone:'yes'}})");
 assert.equal(a.run("campaignDraft(s,2,1).answers.bat"),undefined);assert.equal(a.run('picked'),null);
});
test('body part buttons record correct observations without any pin, reject wrong choices, and move to the next animal',()=>{
 const a=appHarness({three:true});a.run("enter(1);act('inspect',{dataset:{value:'1'}});act('observe',{dataset:{id:'frog-leg',value:'wrong-0'}})");
 assert.equal(a.run('s.observed.length'),0);assert.equal(a.run('pinned.size'),0);
 a.run("act('inspect',{dataset:{value:'1'}});act('observe',{dataset:{id:'frog-leg',value:'right'}});act('observe',{dataset:{id:'frog-leg',value:'right'}})");
 assert.deepEqual([...a.run('s.observed')],['frog-leg']);assert.equal(a.run('pinned.size'),0);
 a.run("act('inspect',{dataset:{id:'crab',value:'2'}})");assert.equal(a.run('s.activeAnimal'),'crab');assert.equal(a.run('focusIndex'),2);
});
test('any decoded chosen moment is accepted without a prediction; failed retakes preserve the saved photo',()=>{
 const a=appHarness();
 for(const id of ['rabbit','frog','duck','butterfly','crab','marine']){
  a.run(`motionPhase=10;motionPlayer={ready:true,viewed:true,pause(){},destroy(){},capture(){return {dataURL:'data:image/webp;base64,AAAA',width:480,height:270,time:.5,duration:5,phase:10}}};act('motion-capture',{dataset:{id:'${id}'}})`);
  assert.equal(a.run(`s.inquiry.motion.${id}`),1);assert.equal(a.run(`s.inquiry.motionPredictions.${id}`),undefined);assert.equal(a.run(`s.inquiry.motionEvidence.${id}.frame`),motionVideo.videoFrameAt(id,10));assert.equal(a.run(`s.inquiry.motionPhotos.${id}.time`),.5);
  const previous=a.run(`JSON.stringify(s.inquiry.motionPhotos.${id})`);
  a.run(`motionPlayer={ready:false,pause(){},destroy(){},capture(){return null}};act('motion-capture',{dataset:{id:'${id}'}})`);
  assert.equal(a.run(`JSON.stringify(s.inquiry.motionPhotos.${id})`),previous,'a stalled retake preserves the photo');
 }
});

test('completed places enter straight into the mission; the review picker still reaches any earned activity without overwriting works',()=>{
 const a=appHarness();a.run('s=restoreExpedition('+JSON.stringify(JSON.stringify(campaignFixture()))+');enter(5)');
 assert.equal(a.run('screen'),'mission');assert.equal(a.dialog.open,false);
 a.run("act('review-activities',{dataset:{id:'5'}})");
 assert.match(a.dialog.innerHTML,/활동 선택/);assert.match(a.dialog.innerHTML,/내 발명 그리기/);
 const before=a.run('JSON.stringify(s.records)');a.run("act('review-open',{dataset:{id:'5',value:'2'}})");
 assert.equal(a.run('step'),2);assert.equal(a.run('screen'),'mission');assert.equal(a.dialog.open,false);assert.equal(a.run('JSON.stringify(s.records)'),before);
 const fresh=appHarness();fresh.run("enter(1);act('review-open',{dataset:{id:'1',value:'3'}})");assert.equal(fresh.run('step'),0);
});

test('guided invention leads to an empty creative studio, then preserves artwork through the exhibition letter',()=>{
 const a=appHarness();a.run('s=restoreExpedition('+JSON.stringify(JSON.stringify(campaignFixture()))+');stage=5;step=1;screen="mission";advance()');
 assert.equal(a.run('step'),2);assert.equal(a.run('s.studio.strokes.length'),0);assert.match(a.app.innerHTML,/data-studio="drawing"/);
 a.run('advance()');assert.equal(a.run('step'),2);
 a.run('s.studio={...normalizeStudio(null),title:"구름 신발",strokes:[{color:"#294b3e",width:10,points:[{x:10,y:20},{x:40,y:70}]}]};advance()');
 assert.equal(a.run('step'),2);assert.match(a.app.innerHTML,/data-studio-field="purpose"/);assert.doesNotMatch(a.app.innerHTML,/data-action="lab-summary"/);
 a.run('advance()');assert.equal(a.dialog.open,false);
 a.run('s.studio.audience="산책하는 친구";s.studio.purpose="발을 따뜻하게 감싸 줘";s.studio.inspiration="토끼의 털";advance()');
 assert.equal(a.dialog.open,true,'the finished request gets its own moment');assert.match(a.dialog.innerHTML,/부탁 완료!/);a.run("act('close-dialog',{dataset:{}})");assert.equal(a.dialog.open,false);
 assert.equal(a.run('screen'),'commission');assert.equal(a.run('commissionIndex'),2);assert.equal(a.run('s.studioRecord.title'),'구름 신발');
 a.run('act("commission-accept",{dataset:{id:"5"}});submitCommission()');assert.equal(a.run('screen'),'commission');assert.equal(a.run('commissionIndex'),2);
 const restored=model.restoreExpedition(a.saved);assert.equal(restored.studioRecord.title,'구름 신발');assert.ok(campaign.campaignDone(restored,5,0));assert.ok(campaign.campaignDone(restored,5,1));assert.equal(restored.activities.length,25);
});
test('reset keeps the teacher\'s sound settings',()=>{
  const a=appHarness();a.run("s.soundEnabled=false;s.musicOn=false;s.musicVolume=.2;s.activities=['1-0'];act('reset',{dataset:{}})");
  assert.equal(a.run('s.activities.length'),0);assert.equal(a.run('s.soundEnabled'),false);assert.equal(a.run('s.musicOn'),false);assert.equal(a.run('s.musicVolume'),.2);
});

test('request cards move with the deck buttons and a blank reply jumps to the card holding the first blank',()=>{
 const a=appHarness();a.run('s='+JSON.stringify(campaignFixture())+';s.discovered=[];openCommission(3,0)');
 assert.equal(a.run('requestCard'),0);assert.match(a.app.innerHTML,/data-broadcast-animal="rabbit"/);
 a.run("act('request-card',{dataset:{value:'2'}})");assert.equal(a.run('requestCard'),2);assert.match(a.app.innerHTML,/data-broadcast-animal="duck"/);
 a.run("act('request-card',{dataset:{value:'9'}})");assert.equal(a.run('requestCard'),2);
 a.run("for(const r of missionRows(s,3,0))chooseCommission(s,3,0,r.key,r.answer);for(const r of missionRows(s,3,1))if(r.key!=='butterfly-life')chooseCommission(s,3,1,r.key,r.answer);requestCard=0;act('commission-submit',{dataset:{}})");
 assert.equal(a.run('screen'),'commission');assert.equal(a.run('requestCard'),3);assert.match(a.app.innerHTML,/data-broadcast-animal="butterfly"/);assert.match(a.run('feedback.text'),/나비 · 움직임/);
 // Item 6: the missing movement points at the body-part row of the path, where the movement now comes from.
 assert.match(a.app.innerHTML,/class="cast-row retry" data-row="butterfly-life"/);
});


test('effect volume input persists independently and survives record reset',()=>{
 const a=appHarness(),control={id:'sound-volume',value:'35',nextElementSibling:{textContent:''}};
 a.inputControl(control);
 assert.equal(control.nextElementSibling.textContent,'35%');
 assert.equal(JSON.parse(a.saved).soundVolume,.35);
 assert.equal(JSON.parse(a.saved).musicVolume,.85);
 a.run("act('reset',{dataset:{}})");
 assert.equal(a.run('s.soundVolume'),.35);
});

test('concept clips open only when unlocked, stop the village music, and can be closed',()=>{
 const a=appHarness();a.run("act('concept-open',{dataset:{id:'warm-fur'}})");assert.equal(a.dialog.open,false);
 a.run("s.designs[0].problem='warm';s.designs[0].experiment.sourceSeen=true;s.designs[0].experiment.level=2;s.designs[0].experiment.trials=[{problem:'warm',level:1,prediction:'less'},{problem:'warm',level:2,prediction:'less'}];conceptPlayer=null;act('concept-open',{dataset:{id:'warm-fur'}})");
 assert.equal(a.dialog.open,true);assert.match(a.dialog.innerHTML,/concept-player/);assert.match(a.dialog.innerHTML,/털이 몸의 열을 지키는 방법/);assert.match(a.dialog.innerHTML,/data-action="close-dialog"/);
 a.run("act('close-dialog',{dataset:{}})");assert.equal(a.dialog.open,false);
 // While a player is open the village theme is asked to stop.
 a.run("conceptPlayer={destroy(){}};syncMusic()");assert.equal(a.music.at(-1),null);a.run("conceptPlayer=null;syncMusic()");assert.equal(a.music.at(-1),'village');
});

test('voice off mutes the story films and keeps their music playing; voice on keeps the films as they were',()=>{
 const a=appHarness();
 // Voice on: the films carry their own songs, so the music stops (unchanged).
 a.run("s.voiceOn=true;screen='intro';syncMusic()");assert.equal(a.music.at(-1),null);
 a.run("screen='outro';syncMusic()");assert.equal(a.music.at(-1),null);
 // Voice off: the films play muted, so the song each film carries keeps playing.
 a.run("s.voiceOn=false;screen='intro';syncMusic()");assert.equal(a.music.at(-1),'village');
 a.run("screen='outro';syncMusic()");assert.equal(a.music.at(-1),'finale');
 a.run("screen='ending';syncMusic()");assert.equal(a.music.at(-1),'finale');
 a.run("s.musicOn=false;screen='intro';syncMusic()");assert.equal(a.music.at(-1),null);
});

test('a wrong observation names what to look at again and is kept as a helped answer across reload',()=>{
 const a=appHarness({three:true});a.run("s.adminUnlocked=true;stage=1;step=2;s.step[1]=2;s.activeAnimal='rabbit';enter(1)");
 a.run("act('observe',{dataset:{id:'rabbit-ear',value:'wrong-0'}})");
 assert.equal(a.run('feedback.text'),'‘귀가 짧고 둥글어’는 그림과 달라. 그림에서 귀의 길이를 크게 확대해 봐. 무엇이 보여?');assert.deepEqual([...a.run('feedback.wrong')],['observe:wrong-0']);
 assert.equal(a.run("s.observeTries['rabbit-ear']"),'helped');assert.equal(a.run('focusIndex'),0);
 a.run("act('inspect',{dataset:{value:'0'}});act('observe',{dataset:{id:'rabbit-ear',value:'right'}});act('observe',{dataset:{id:'rabbit-ear',value:'right'}})");
 assert.equal(a.run("s.observeTries['rabbit-ear']"),'helped','tapping again never turns a helped answer into a first try');
 a.run("act('observe',{dataset:{id:'rabbit-fur',value:'right'}})");assert.equal(a.run("s.observeTries['rabbit-fur']"),'first');
 const saved=model.restoreExpedition(a.saved);assert.deepEqual(saved.observeTries,{'rabbit-ear':'helped','rabbit-fur':'first'});
 assert.deepEqual(saved.observed.filter(id=>id.startsWith('rabbit')),['rabbit-ear','rabbit-fur']);
});

test('a fresh learner reaches the certificate with the actions the buttons send; repeated taps never duplicate completions or records',()=>{
 const a=appHarness(),act=(action,dataset={})=>a.run(`act(${JSON.stringify(action)},{dataset:${JSON.stringify(dataset)}})`),activityCount=()=>a.run('s.activities.length');
 const tapTwice=code=>{a.run(code);a.run(code);};
 const answerRequest=stage=>{for(let pass=0;pass<3;pass++)for(const i of [0,1]){const rows=JSON.parse(a.run(`JSON.stringify(missionRows(s,${stage},${i},campaignDraft(s,${stage},${i})).map(r=>[r.key,r.answer]))`));
   for(const [key,value] of rows)act('commission-choice',{key,value:String(value),commissionIndex:String(i)});}
  if(stage===2)act('commission-choice',{key:'criterion',value:'six',commissionIndex:'1'});};
 const finishRequest=stage=>{act('commission-accept',{id:String(stage)});assert.equal(a.run('screen'),'commission');answerRequest(stage);answerRequest(stage);tapTwice('submitCommission()');
  if(stage===2){assert.equal(a.run('screen'),'reward');return;}
  assert.equal(a.run('screen'),'commission',`request ${stage} leads into its last challenge`);assert.equal(a.run('commissionIndex'),2);
  a.run(`for(const r of missionRows(s,${stage},2,campaignDraft(s,${stage},2)))act('commission-choice',{dataset:{key:r.key,value:String(r.answer),commissionIndex:'2'}});`);
  tapTwice('submitCommission()');
  assert.equal(a.run('screen'),stage===5?'outro':'reward',`request ${stage}`);assert.ok(a.run(`restoredPlaces(s).includes(${stage})`));};
 act('start');assert.equal(a.run('screen'),'intro');act('story-skip');assert.equal(a.run('screen'),'map');
 act('enter',{id:'1'});assert.equal(a.run('s.adminUnlocked'),false);
 act('observe',{id:'frog-skin',value:'wrong-0'});act('animal-tab',{id:'crab'});
 act('observe',{id:'crab-shell',value:'right'});a.run('continueForest()');
 assert.match(a.app.innerHTML,/data-action="observe"[^>]*disabled/);
 act('inspect',{value:String(model.OBSERVATIONS.frog.findIndex(o=>o.id==='frog-skin'))});
 for(const r of [0,1,2,3]){
  for(const id of model.OBSERVE_PAIRS[r]){act('observe',{id:model.OBSERVE_REQUIRED[id],value:'right'});a.run('continueForest()');}
  for(const q of model.COMPARES[r]){act('compare-answer',{key:q.key,value:`${q.key}-${q.answer}`});a.run('continueForest()');}
  // First comparison only: the learner's own criterion, the same-criterion O/X and a one-line reason come before the next pair.
  if(r===0){assert.equal(a.run('step'),1);assert.equal(activityCount(),1);assert.match(a.app.innerHTML,/data-action="first-criterion"/);
   tapTwice(`act('first-criterion',{dataset:{value:'cover'}})`);tapTwice(`act('first-sort',{dataset:{id:'frog',value:'no'}})`);tapTwice(`act('first-sort',{dataset:{id:'crab',value:'yes'}})`);
   tapTwice(`act('first-reason-done',{dataset:{}})`);assert.equal(a.run('step'),1,'an empty reason does not move on');
   tapTwice(`act('first-reason-fill',{dataset:{}})`);tapTwice(`act('first-reason-done',{dataset:{}})`);assert.equal(a.run('step'),1,'the finished record shows before the next pair');assert.match(a.app.innerHTML,/<b>내 기준<\/b> 몸 덮개/);a.run('continueForest()');
   assert.equal(a.run('step'),2);assert.equal(activityCount(),2);assert.deepEqual(JSON.parse(a.run('JSON.stringify(s.firstSort)')),{criterion:'cover',answers:{frog:'no',crab:'yes'},reason:model.FIRST_SORT.cover.because,done:true});}
 }
 assert.equal(activityCount(),8);assert.equal(a.dialog.open,true);assert.equal(a.run('screen'),'reward');
 act('commission-open',{id:'1'});finishRequest(1);
 a.run('enter(2)');for(const id of model.SORT_ANIMALS){act('pick',{ref:'sort-'+id,id});act('place',{dropAction:'sort',zone:model.ANIMALS[id].wings?'yes':'no'});}
 tapTwice('advance()');act('verify-run');act('verify-cause',{value:'opinion'});act('verify-fix',{value:'wings'});act('verify-recheck');a.run('advance()');
 assert.equal(activityCount(),10);finishRequest(2);
 a.run('enter(3)');
 for(const r of [0,1]){
  for(const d of model.DISCOVERIES.slice(r*3,r*3+3)){act('habitat',{id:d.habitat});act('discover',{id:d.id});
   assert.doesNotMatch(a.app.innerHTML,new RegExp(d.text.slice(0,12)),'the answer sentence waits for the prediction');
   act('motion-predict',{id:d.animal,value:'part'});assert.doesNotMatch(a.app.innerHTML,new RegExp(d.text.slice(0,12)),'the answer waits for the photo');
   a.run(`motionPhase=10;motionPlayer={ready:true,viewed:true,pause(){},seek(){},destroy(){},capture(){return {dataURL:'data:image/webp;base64,AAAA',width:480,height:270,time:.5,duration:5,phase:10}}}`);act('motion-capture',{id:d.animal});}
  tapTwice('advance()');
 }
 // Stage 3: both photo rounds first, then the frog and crab links, then the relay with the found animals.
 for(const id of ['frog','crab']){for(const [i,key] of ['environment','body','life'].entries()){const v=model.LINKS[id].answer[i];act('pick',{ref:'link-'+v,value:v,kind:key});act('place',{dropAction:'link',key,id});}
  a.run('advance()');}
 // Without 3D each pick crosses its place at once.
 for(const id of ['rabbit','frog','butterfly','crab']){act('relay-pick',{id});act('relay-go');}
 assert.equal(a.run('relay.phase'),'done');a.run('advance()');
 assert.equal(activityCount(),15);finishRequest(3);
 a.run('enter(4)');
 for(const r of [0,1,2]){const c=model.CASES[r],g=[['place','cover'],['place','move'],['place','paws']][r];
  for(const id of g){const v=String(c.clues.findIndex(k=>k.id===id));act('clue-open',{value:v});act('clue-spend',{value:v});}
  act('case-animal',{id:c.animal});tapTwice('advance()');
  act('case-habitat',{value:c.habitat});act('case-reason',{value:c.reason});a.run('advance()');
 }
 assert.equal(activityCount(),21);finishRequest(4);
 a.run('enter(5)');act('design-problem',{value:'swim'});act('design-choice',{key:'feature',value:'web'});act('source-seen');
 act('pick',{ref:'part-wide',value:'wide'});act('place',{dropAction:'design-part',key:'toe',anchorX:'262',anchorY:'196'});a.input('물살 쌩쌩 오리발');tapTwice('advance()');act('swim-continue');
 for(const level of ['1','3']){act('experiment-level',{value:level});act('prediction',{value:'more'});act('experiment-run');}
 act('lab-summary');act('reflection',{value:'changed'});a.inputControl({id:'experiment-note',value:'폭을 넓게 바꾸니 물을 더 많이 밀었어.'});act('explain',{value:'match'});a.run('advance()');
 assert.equal(activityCount(),23);
 a.run('s.studio={...s.studio,title:"날개 우산",strokes:[{color:"#294b3e",width:10,points:[{x:10,y:20},{x:400,y:300}]}]};advance()');
 a.run('s.studio.audience="비 오는 날 걷는 친구";s.studio.purpose="날개처럼 넓게 덮어 줘";s.studio.inspiration="오리 날개";advance()');
 assert.equal(activityCount(),25);assert.match(a.dialog.innerHTML,/부탁 완료!/);act('close-dialog');assert.equal(a.dialog.open,false);finishRequest(5);
 assert.equal(a.dialog.open,false,'the last place goes straight into the finale film');a.run('finishStory()');assert.equal(a.run('screen'),'gallery');
 const saved=model.restoreExpedition(a.saved);assert.equal(saved.activities.length,25);assert.equal(Object.keys(saved.campaign.records).length,14,'the repeated garden challenge is optional');
 assert.deepEqual(campaign.restoredPlaces(saved),[1,2,3,4,5]);assert.equal(saved.studioRecord.title,'날개 우산');
 assert.equal(saved.observeTries['frog-skin'],'helped');assert.equal(saved.observeTries['crab-shell'],'first');
 assert.equal(new Set(saved.activities).size,25);
 const resumed=appHarness({storedRecord:a.saved});
 resumed.run("act('start',{dataset:{}});act('ending',{dataset:{}})");
 assert.equal(resumed.run('screen'),'ending');
 assert.match(resumed.app.innerHTML,/동물 탐험대 연구원 인증서/);
 act('ending');assert.equal(a.run('screen'),'ending');assert.match(a.app.innerHTML,/동물 탐험대 연구원 인증서/);assert.doesNotMatch(a.app.innerHTML,/탐험 별/);
 assert.match(a.app.innerHTML,/data-action="certificate-png"[^>]*>PNG 저장<\/button><button[^>]*data-action="certificate-close"[^>]*>닫기<\/button>/,'close sits right after PNG save');assert.doesNotMatch(a.app.innerHTML,/복구된 지도/);
 act('certificate-close');assert.equal(a.run('screen'),'gallery','close returns to the screen the certificate was opened from');
 act('ending');assert.equal(a.run('screen'),'ending','the finished record still opens the certificate');assert.match(a.app.innerHTML,/hud-left[\s\S]*data-action="map"[^>]*aria-label="마을 지도로 가기"/,'the map icon stays in the top-left corner');
 a.run("navigation.reset(routeNow())");act('certificate-close');assert.equal(a.run('screen'),'map','with nothing to go back to, close opens the map');act('ending');
 act('download');assert.match(a.dialog.innerHTML,/“날개 우산”이야/);assert.match(a.dialog.innerHTML,/가까이 보니 서로 달랐어/);assert.doesNotMatch(a.dialog.innerHTML,/TXT|첫 시도에 맞힌 문항 12개/);
});

// 2026-12-26 (pass block): a wrong observation no longer allows an immediate different answer. The options wait until
// that part is looked at again; each wrong pick still gets its own hint and the helped record is kept.
test('wrong observations wait for a second look at the part and preserve helped records',()=>{
 const a=appHarness({three:true});const i=a.run("OBSERVATIONS.frog.findIndex(o=>o.id==='frog-skin')");a.run("enter(1);act('observe',{dataset:{id:'frog-skin',value:'wrong-0'}})");
 assert.equal(a.run('view().relook'),'frog-skin');
 assert.match(a.app.innerHTML,/data-action="observe"[^>]*disabled/);
 assert.deepEqual([...a.run('feedback.wrong')],['observe:wrong-0']);
 const firstHint=a.run('feedback.text');
 a.run(`act('inspect',{dataset:{value:'${i}'}})`);assert.doesNotMatch(a.app.innerHTML,/data-action="observe"[^>]*(?:disabled|aria-disabled="true")/);
 a.run("act('observe',{dataset:{id:'frog-skin',value:'wrong-1'}})");
 assert.notEqual(a.run('feedback.text'),firstHint);
 assert.deepEqual([...a.run('feedback.wrong')],['observe:wrong-1']);
 assert.equal(a.run('s.observed.length'),0);
 a.run(`act('inspect',{dataset:{value:'${i}'}})`);
 a.run("act('observe',{dataset:{id:'frog-skin',value:'right'}})");
 assert.equal(a.run('view().relook'),null);assert.deepEqual([...a.run('s.observed')],['frog-skin']);
 assert.equal(model.restoreExpedition(a.saved).observeTries['frog-skin'],'helped');
 assert.match(a.app.innerHTML,/<details class="forest-extra">/);assert.match(a.app.innerHTML,/더 알아보기/);
 assert.doesNotMatch(a.app.innerHTML,/data-action="aha-pick"/);
 const old=model.restoreExpedition(JSON.stringify({...JSON.parse(a.saved),ahaPicks:{'frog-skin':1}}));
 assert.equal(old.ahaPicks['frog-skin'],1);
});

test('auto-run leaves investigation to the learner and stops before observation answers',()=>{
 const a=appHarness();a.run("s.adminUnlocked=true;enter(4)");assert.doesNotMatch(a.app.innerHTML,/data-action="auto-run"/);
 assert.equal(a.run('autoRun'),null);assert.equal(a.run('s.cases[0].opened.length'),0,'investigation clues are collected by the learner');
 assert.ok(!a.run('s.cases[0].candidate'),'the animal guess stays with the learner');assert.equal(a.run('step'),0);assert.equal(a.dialog.open,false);
 const b=appHarness();b.run('enter(1)');
 assert.doesNotMatch(b.app.innerHTML,/data-action="auto-run"/);
 assert.equal(b.run('focusIndex'),2);assert.equal(b.run('s.observed.length'),0);

});

test('pair discoveries preserve the next observation without opening a dialog',()=>{
 const a=appHarness();a.run('stage=1;step=6;go("mission");pairReward(2)');
 assert.equal(a.dialog.open,false);assert.equal(a.run('screen'),'mission');assert.equal(a.run('step'),6);
});

test('sound controls appear only in settings and narration is not installed',()=>{
 const a=appHarness();assert.doesNotMatch(a.app.innerHTML,/data-action="sound-all"|data-npc-voice|NPC 음성/);
 a.run('settings()');assert.match(a.dialog.innerHTML,/sound-volume/);assert.match(a.dialog.innerHTML,/music-volume/);
 assert.doesNotMatch(source,/installNpcNarration/);
});


test('normal forest answers auto-advance to restoration in fourteen answers plus two focus picks',()=>{
 const a=appHarness({clock:true});a.run('enter(1)');let answers=0,picks=0;
 for(const [round,pair] of model.OBSERVE_PAIRS.entries()){
  for(const animal of pair){
   assert.equal(a.run('s.activeAnimal'),animal);
   a.run(`act('observe',{dataset:{id:'${model.OBSERVE_REQUIRED[animal]}',value:'right'}})`);
   a.run(`act('observe',{dataset:{id:'${model.OBSERVE_REQUIRED[animal]}',value:'right'}})`);
   answers++;a.flushTimers();
  }
  // From the third pair the learner picks what to compare and answers that one question (item 5).
  const asked=model.COMPARE_FOCUS[round]?[model.COMPARES[round][1]]:model.COMPARES[round];
  if(model.COMPARE_FOCUS[round]){assert.match(a.app.innerHTML,/무엇을 견줘 볼까/);a.run(`act('compare-focus',{dataset:{value:'difference'}})`);picks++;}
  for(const q of asked){
   a.run(`act('compare-answer',{dataset:{key:'${q.key}',value:'${q.key}-${q.answer}'}})`);
   answers++;a.flushTimers();
  }
  if(round===0){assert.equal(a.run('step'),1,'the forest waits for the learner’s own criterion');
   a.run(`act('first-criterion',{dataset:{value:'feet'}});act('first-sort',{dataset:{id:'frog',value:'yes'}});act('first-sort',{dataset:{id:'crab',value:'no'}});s.firstSort.reason='개구리만 물갈퀴가 있어서';act('first-reason-done',{dataset:{}})`);a.flushTimers();assert.equal(a.run('step'),2);}
 }
 assert.equal(answers,14);assert.equal(picks,2);assert.equal(a.run('screen'),'reward');assert.equal(a.dialog.open,true);
 const saved=model.restoreExpedition(a.saved);assert.equal(saved.observed.length,8);assert.equal(saved.activities.length,8);assert.equal(saved.firstSort.done,true);assert.equal(model.forestAnswerCount(saved),14);
 assert.deepEqual(campaign.restoredPlaces(saved),[1]);assert.deepEqual(saved.campaign.records,{});
});

test('a save that finished the first comparison before the criterion record is never held back',()=>{
 const old=campaignFixture();delete old.firstSort;
 const a=appHarness({clock:true,storedRecord:JSON.stringify(old)});
 a.run('enter(1);step=1;s.step[1]=1;render()');
 assert.match(a.app.innerHTML,/data-action="first-criterion"/,'the criterion is offered on a revisit');
 assert.match(a.app.innerHTML,/data-action="advance"/,'and the usual next button is still there');
 a.run("act('advance',{dataset:{}})");assert.equal(a.run('step'),2);
 const saved=model.restoreExpedition(a.saved);assert.deepEqual(saved.activities,old.activities);assert.deepEqual(saved.completed,old.completed);assert.equal(saved.firstSort.done,false);
});
test('typing the reason keeps the field in place and saves the draft',()=>{
 const a=appHarness({clock:true});a.run('enter(1)');
 for(const id of model.OBSERVE_PAIRS[0]){a.run(`act('observe',{dataset:{id:'${model.OBSERVE_REQUIRED[id]}',value:'right'}})`);a.flushTimers();}
 for(const q of model.COMPARES[0]){a.run(`act('compare-answer',{dataset:{key:'${q.key}',value:'${q.key}-${q.answer}'}})`);a.flushTimers();}
 a.run("act('first-criterion',{dataset:{value:'bill'}});act('first-sort',{dataset:{id:'frog',value:'yes'}})");
 assert.deepEqual(JSON.parse(a.run('JSON.stringify(s.firstSort.answers)')),{},'a wrong O is not kept');
 a.run("act('compare-look',{dataset:{id:'frog'}});dialog.close()");
 a.run("act('first-sort',{dataset:{id:'frog',value:'no'}});act('first-sort',{dataset:{id:'crab',value:'no'}})");
 assert.match(a.app.innerHTML,/부리만으로는 나뉘지 않아/);
 a.run("act('first-reason-done',{dataset:{}})");assert.equal(a.run('step'),1,'no reason is taken for a criterion that does not split');
 a.run("act('first-criterion',{dataset:{value:'cover'}});act('first-sort',{dataset:{id:'frog',value:'no'}});act('first-sort',{dataset:{id:'crab',value:'yes'}})");
 const before=a.app.innerHTML;assert.match(before,/id="first-reason"/);
 a.inputControl({id:'first-reason',value:'게만 껍데기가 있어서'+'가'.repeat(60)});
 assert.equal(a.run('s.firstSort.reason').length,model.FIRST_REASON_MAX);assert.equal(a.app.innerHTML,before,'typing never redraws the panel');
 assert.equal(model.restoreExpedition(a.saved).firstSort.reason.length,model.FIRST_REASON_MAX,'the draft is saved as it is typed');
 a.inputControl({id:'first-reason',value:'게만 껍데기가 있어서'});
 a.run("act('first-reason-done',{dataset:{}});act('first-reason-done',{dataset:{}})");a.flushTimers();assert.equal(a.run('step'),2);
 assert.deepEqual(model.restoreExpedition(a.saved).firstSort,{criterion:'cover',answers:{frog:'no',crab:'yes'},reason:'게만 껍데기가 있어서',done:true});
});
test('exploring another part or leaving the forest cancels a pending automatic transition',()=>{
 const a=appHarness({clock:true});a.run("enter(1);act('observe',{dataset:{id:'frog-skin',value:'right'}});act('inspect',{dataset:{value:'0'}})");
 a.flushTimers();assert.equal(a.run('s.activeAnimal'),'frog');assert.equal(a.run('focusIndex'),0);
 assert.deepEqual([...a.run('s.observed')],['frog-skin']);assert.doesNotMatch(a.app.innerHTML,/data-action="observe"/);
 a.run("act('inspect',{dataset:{id:'crab',value:'2'}});act('observe',{dataset:{id:'crab-shell',value:'right'}});go('map')");
 a.flushTimers();assert.equal(a.run('screen'),'map');assert.equal(a.run('step'),0);
});


test('garden answers move through sorting, verification and requests without next-button presses',()=>{
 const a=appHarness({clock:true});a.run('s.adminUnlocked=true;enter(2)');
 for(const id of model.SORT_ANIMALS)a.run(`act('sort',{dataset:{id:'${id}',value:'${model.ANIMALS[id].wings?'yes':'no'}'}})`);
 a.flushTimers();assert.equal(a.run('step'),1);assert.equal(a.run('s.inquiry.verify[0].ran'),true);
 assert.equal(a.run("panelPages.get(panelKey('.verify-steps'))"),1);
 a.run("act('verify-cause',{dataset:{value:'opinion'}})");
 assert.equal(a.run("panelPages.get(panelKey('.verify-steps'))"),2);
 a.run("act('verify-fix',{dataset:{value:'wings'}})");a.flushTimers();
 assert.equal(a.run('screen'),'commission');assert.equal(a.dialog.open,false);
 assert.equal(a.run('requestCard'),0);assert.match(a.app.innerHTML,/data-request-part="1"/);
 a.run("act('commission-choice',{dataset:{key:'criterion',value:'six',commissionIndex:'1'}})");
 for(const id of ['hen','bat','bee','snail'])a.run(`act('commission-sort',{dataset:{id:'${id}',value:'${id==='bee'?'yes':'no'}',commissionIndex:'1'}})`);
 a.flushTimers();assert.equal(a.run('screen'),'commission','the reply waits for the finish button');assert.match(a.app.innerHTML,/commission-finish is-ready/);
 a.run("act('commission-submit',{dataset:{}})");assert.equal(a.run('campaignDone(s,2,2)'),false);
 assert.equal(a.run('screen'),'reward');assert.equal(a.run('s.activities.length'),2);
});

test('garden auto progression waits for correct answers and stops on navigation',()=>{
 const a=appHarness({clock:true});a.run('s.adminUnlocked=true;enter(2)');
 for(const id of model.SORT_ANIMALS)a.run(`act('sort',{dataset:{id:'${id}',value:'no'}})`);
 a.flushTimers();assert.equal(a.run('step'),0);assert.ok(a.run('feedback.wrong.length')>0);
 for(const id of model.SORT_ANIMALS)a.run(`act('sort',{dataset:{id:'${id}',value:'${model.ANIMALS[id].wings?'yes':'no'}'}})`);
 a.run("go('map')");a.flushTimers();assert.equal(a.run('screen'),'map');assert.equal(a.run('step'),0);
});


test('all six dome photos come first and advance without extra taps, then the frog and crab life links',()=>{
 const a=appHarness({clock:true});a.run('s.adminUnlocked=true;enter(3)');
 for(const round of [0,1]){
  for(const d of model.DISCOVERIES.slice(round*3,round*3+3)){
   assert.equal(a.run('activeHabitat'),d.habitat);
   assert.match(a.app.innerHTML,new RegExp('data-motion="'+d.animal+'"'));
   assert.doesNotMatch(a.app.innerHTML,/data-action="auto-run"|기록 확인 ·|세 마리 기록 완료/);
   a.run(`act('motion-capture',{dataset:{id:'${d.animal}'}})`);a.flushTimers();
  }
  assert.equal(a.run('step'),round+1,'photos of the next three animals, then the first life link');
 }
 for(const id of ['frog','crab']){
  for(const [i,key] of ['environment','body','life'].entries())a.run(`act('link',{dataset:{id:'${id}',key:'${key}',value:'${model.LINKS[id].answer[i]}'}})`);
  a.flushTimers();
 }
 // Then the relay with all six found animals (no 3D here: a pick crosses its place at once).
 assert.equal(a.run('step'),4);assert.equal(a.run('relayAnimals(s).length'),6);
 for(const id of ['butterfly','duck','butterfly','marine']){a.run(`act('relay-pick',{dataset:{id:'${id}'}});act('relay-go',{dataset:{}})`);}
 assert.equal(a.run('relay.phase'),'done');a.flushTimers();a.run("act('advance',{dataset:{}})");
 assert.equal(a.run('screen'),'commission');assert.equal(a.run('s.activities.length'),5);
 assert.equal(a.run('Object.keys(s.inquiry.motion).length'),6);
});

test('all investigations advance from collected clues and the animal without extra evidence selections',()=>{
 const a=appHarness({clock:true});a.run('s.adminUnlocked=true;enter(4)');
 for(const [round,c] of model.CASES.entries()){
  const clues=[['place','cover'],['place','move'],['place','paws']][round];
  for(const id of clues)a.run(`act('flashlight-clue',{dataset:{value:'${c.clues.findIndex(k=>k.id===id)}'}})`);
  a.run(`act('case-animal',{dataset:{id:'${c.animal}'}})`);a.flushTimers();
  assert.equal(a.dialog.open,false);assert.equal(a.run('step'),round*2+1);
  assert.deepEqual([...a.run(`s.cases[${round}].grounds`)],clues);
  assert.deepEqual(JSON.parse(a.run(`JSON.stringify(s.cases[${round}].excluded)`)),{});
  a.run(`act('case-habitat',{dataset:{value:'${c.habitat}'}});act('case-reason',{dataset:{value:'${c.reason}'}})`);a.flushTimers();
 }
 assert.equal(a.run('screen'),'commission');assert.equal(a.run('s.activities.length'),6);
 const saved=model.restoreExpedition(a.saved);
 assert.equal(Object.keys(saved.records.cases).length,3);
});

test('request cards grade immediately, retry immediately and progress across every part and challenge',()=>{
 for(const stage of [1,2,3,4,5]){
  const a=appHarness({clock:true});a.run('s='+JSON.stringify(campaignFixture())+`;openCommission(${stage},0)`);
  if(stage===5){
   // Older saves retain their two retest tasks.
   a.run(`for(const part of [0,1]){const d=campaignDraft(s,5,part),p=designProblem(s,part),r=RETEST[p];d.trials=[{problem:p,level:1},{problem:p,level:2},{problem:p,level:3}];d.answers={choice:String(r.target),reason:'fit'};}progressRequest()`);a.flushTimers();a.run("act('commission-submit',{dataset:{}})");
  }else{
   let attempts=0;
   while(a.run('screen')==='commission'&&a.run('commissionIndex')<2){
    assert.ok(attempts++<12);
    const card=a.run('requestCards(s,stage,requestParts(stage,commissionIndex))[requestCard]');
    if(card.kind==='own-sort')a.run(`chooseCommission(s,stage,${card.part},'criterion','six')`);
    const rows=a.run(`requestCards(s,stage,requestParts(stage,commissionIndex))[requestCard].rows`);
    for(const r of rows){
     if(a.run(`Object.hasOwn(explorationAnswers(s,stage,${card.part}),${JSON.stringify(r.key)})`))continue;
     const wrong=r.options.find(([value])=>value!==r.answer)?.[0];
     // 2026-12-26: the own-sort is judged once all four animals are in, so a single wrong card gets no grade yet.
     if(wrong){a.run(`act('commission-choice',{dataset:{key:'${r.key}',value:'${wrong}',commissionIndex:'${card.part}'}})`);if(card.kind!=='own-sort')assert.equal(a.run('feedback.good'),false);}
     a.run(`act('commission-choice',{dataset:{key:'${r.key}',value:'${r.answer}',commissionIndex:'${card.part}'}})`);
    }
    // A finished broadcast script waits for its broadcast (here: the learner moves on after listening).
    a.flushTimers();if(card.kind==='broadcast'){assert.equal(a.run('commissionIndex===2||requestCards(s,stage,requestParts(stage,commissionIndex))[requestCard]?.animal'),card.animal||true,'still on the finished script');a.run(`act('broadcast-next',{dataset:{}})`);a.flushTimers();}
    if(a.run('screen')==='commission'&&a.run('commissionIndex')<2&&a.run('requestCards(s,stage,requestParts(stage,commissionIndex)).every(c=>cardReady(s,stage,c))'))a.run("act('commission-submit',{dataset:{}})");
   }
  }
  if(stage!==2){assert.equal(a.run('commissionIndex'),2);a.run(`for(const row of missionRows(s,stage,2))act('commission-choice',{dataset:{key:row.key,value:row.answer,commissionIndex:'2'}})`);a.flushTimers();if(stage===3){assert.equal(a.run('screen'),'commission','the special broadcast waits too');a.run(`act('broadcast-next',{dataset:{}})`);a.flushTimers();}
   assert.equal(a.run('screen'),'commission','the challenge waits for its finish button');a.run("act('commission-submit',{dataset:{}})");}
  assert.equal(a.run('screen'),'reward','stage '+stage+' ends on the reward');assert.equal(a.dialog.open,true);
  assert.equal(a.run('campaignDone(s,stage,0)&&campaignDone(s,stage,1)'),true);
 }
});

test('completion opens the compact NPC dialogue, stays on the reward screen, then its button shows the restoration once',()=>{
 for(const stage of [1,2,3,4,5]){
  const a=appHarness({clock:true});a.run('s='+JSON.stringify(campaignFixture())+`;s.campaign=freshCampaign(${JSON.stringify(Array.from({length:stage},(_,i)=>i+1))});stage=${stage};completeStage(true)`);
  if(stage<5){
    assert.match(a.dialog.innerHTML,/건너뛰기/);
    assert.ok(a.dialog.innerHTML.includes('data-concept="'+['','rabbit','sort-criteria','habitat-life','duck'][stage]+'"'));
    a.run("act('close-dialog',{dataset:{}})");
  }
  assert.equal(a.dialog.open,true);assert.match(a.dialog.innerHTML,/복구 완료/);
  assert.doesNotMatch(a.dialog.innerHTML,/npc-scene-detail|편지 읽기/);
  a.flushTimers();assert.equal(a.dialog.open,false);assert.equal(a.run('screen'),'reward','the stage ends on its own reward screen');
  assert.equal(a.run('pendingRestoration'),stage);
  a.run("act('map',{dataset:{}})");assert.equal(a.run('screen'),'map');
  assert.equal(a.run('selectedStage'),Math.min(stage+1,5));assert.equal(a.run('autoEnter'),false);
  assert.equal(a.run('pendingRestoration'),null);
  const after=a.run('screen');a.flushTimers();assert.equal(a.run('screen'),after);
 }
 const a=appHarness({clock:true});a.run('s='+JSON.stringify(campaignFixture())+';stage=1;completeStage();go("home")');a.flushTimers();assert.equal(a.run('screen'),'home');
 const last=appHarness({clock:true});last.run('s='+JSON.stringify(campaignFixture())+';s.campaign=freshCampaign([1,2,3,4,5]);stage=5;completeStage(false,true)');
 assert.equal(last.run('screen'),'outro','the first completion of the last place plays the finale film with no reward screen or button');assert.equal(last.dialog.open,false);
 last.flushTimers();assert.equal(last.run('screen'),'outro');last.run('finishStory()');assert.equal(last.run('screen'),'gallery');
});

test('teacher demo button is hidden by default and its setting survives reload',()=>{
 const a=appHarness();a.run('s.adminUnlocked=true;enter(3)');assert.doesNotMatch(a.app.innerHTML,/data-action="auto-run"/);
 a.run('act("auto-run-visibility",{dataset:{}})');assert.equal(a.run('s.showAutoRun'),true);
 assert.match(a.app.innerHTML,/data-action="auto-run"/);assert.match(a.dialog.innerHTML,/자동 진행 시연 버튼 표시/);
 assert.equal(model.restoreExpedition(a.saved).showAutoRun,true);
 a.run('act("auto-run-visibility",{dataset:{}})');assert.doesNotMatch(a.app.innerHTML,/data-action="auto-run"/);
 assert.equal(model.restoreExpedition(a.saved).showAutoRun,false);
});

test('the activity list replays the workshop film instead of opening a lab page',()=>{
 const a=appHarness();a.run("s.adminUnlocked=true;enter(5);act('review-activities',{dataset:{id:'5'}})");
 assert.match(a.dialog.innerHTML,/2\. 원리 영상 보기/);assert.match(a.dialog.innerHTML,/data-action="concept-open" data-id="webbed-foot" disabled/);
 a.run("act('close-dialog',{dataset:{}});act('design-choice',{dataset:{key:'feature',value:'web'}});act('design-part',{dataset:{key:'toe',value:'wide'}});s.designs[0].name='물살 신발';act('advance',{dataset:{}});act('swim-continue',{dataset:{}});act('close-dialog',{dataset:{}});act('review-activities',{dataset:{id:'5'}})");
 assert.match(a.dialog.innerHTML,/✓ 2\. 원리 영상 보기/);assert.doesNotMatch(a.dialog.innerHTML,/data-action="concept-open" data-id="webbed-foot" disabled/);
 a.run("act('concept-open',{dataset:{id:'webbed-foot'}})");assert.match(a.dialog.innerHTML,/data-concept="webbed-foot"/);assert.equal(a.run('step'),2);
});
test('choosing an invention feature records it without a second button, including restored drafts',()=>{
 const a=appHarness();a.run("s.adminUnlocked=true;enter(5);act('design-choice',{dataset:{key:'feature',value:'web'}})");
 assert.equal(a.run('s.designs[0].experiment.sourceSeen'),true);
 assert.doesNotMatch(a.app.innerHTML,/data-action="source-seen"/);
 const old=JSON.parse(a.run('JSON.stringify(s)'));old.designs[0].experiment.sourceSeen=false;
 assert.equal(model.restoreExpedition(JSON.stringify(old)).designs[0].experiment.sourceSeen,true);
});

test('backgrounding postpones automatic movement until the activity is visible again',()=>{
 const a=appHarness({clock:true});a.run("s.adminUnlocked=true;enter(3);s.inquiry.motion.rabbit=MOTION_KEY_FRAME;document.hidden=true;resumeActivityProgress()");
 a.flushTimers();assert.equal(a.run('activeHabitat'),'forest');
 a.run('document.hidden=false;resumeActivityProgress()');a.flushTimers();assert.equal(a.run('activeHabitat'),'pond');
 a.run('s.completed=[1];stage=1;completeStage();document.hidden=true');a.flushTimers();assert.equal(a.run('screen'),'reward');assert.equal(a.dialog.open,true);
 a.run('document.hidden=false;resumeActivityProgress()');a.flushTimers();assert.equal(a.run('screen'),'reward');assert.equal(a.dialog.open,false);a.run("act('map',{dataset:{}})");assert.equal(a.run('screen'),'map');assert.equal(a.run('selectedStage'),2);
});

test('screen 07: the frog and crab paths move only with the body part held, in 3D and on the picture screen (item 3)',()=>{
 const state=model.freshExpedition();state.introSeen=true;state.activities=['1-0','1-1','1-2','1-3','1-4','1-5','1-6','1-7','2-0','2-1','2-2','2-3','3-0','3-1'];state.completed=[1,2];state.discovered=model.DISCOVERIES.map(d=>d.id);for(const d of model.DISCOVERIES)state.inquiry.motion[d.animal]=1;state.stage=3;state.step={3:2};
 const a=appHarness({three:true,clock:true,storedRecord:JSON.stringify(state)});a.run('enter(3)');assert.equal(a.run('step'),2);
 assert.match(a.app.innerHTML,/data-3d="linkrun" data-animal="frog"/);assert.ok(!a.app.innerHTML.includes('data-drop-action="link"'),'no card board in 3D');assert.ok(!/문으로|문을 지나/.test(a.app.innerHTML),'no gates');
 assert.match(a.app.innerHTML,/먼저 몸 부분 하나를 골라 들어/);
 const o=()=>a.run("opts3d('linkrun')");
 a.run("act('link-part',{dataset:{value:'fin'}})");assert.equal(o().part,'fin');o().onEnd();assert.ok(!model.restoreExpedition(a.saved).activities.includes('3-2'),'a wrong part never completes the path');
 o().onStuck();assert.match(a.app.innerHTML,/영상에서 개구리가 무엇으로 물을 밀었는지/);
 a.run("act('link-part',{dataset:{value:'web'}})");assert.equal(o().part,'fin','the parts wait for the video');
 a.run("act('link-look',{dataset:{}});dialog.close();act('link-part',{dataset:{value:'web'}})");o().onEnd();
 assert.deepEqual(JSON.parse(a.saved).links.frog,{environment:'pond',body:'web',life:'swim'});
 a.flushTimers();assert.ok(model.restoreExpedition(a.saved).activities.includes('3-2'),'the existing rule completes the activity');assert.equal(a.run('step'),3);
 // The crab path follows the frog path directly; it gets its own 3D path, not the frog's.
 assert.match(a.app.innerHTML,/data-3d="linkrun" data-animal="crab"/);assert.equal(a.run("opts3d('linkrun').animal"),'crab');
 assert.match(readFileSync(new URL('../src/adventure-app.js',import.meta.url),'utf8'),/kind==='linkrun'\?kind\+':'\+host\.dataset\.animal/,'a different animal remounts the path');
 // Without 3D the picture screen runs the same rule with one try button, so no device is stuck.
 const off=appHarness({clock:true,storedRecord:JSON.stringify(state)});off.run('enter(3)');assert.ok(!off.app.innerHTML.includes('data-3d="linkrun"'));assert.match(off.app.innerHTML,/data-action="link-try"/);
 off.run("act('link-part',{dataset:{value:'claw'}});act('link-try',{dataset:{}})");assert.match(off.app.innerHTML,/물에 밀려 앞으로 가지 않아/);assert.ok(!model.restoreExpedition(off.saved).activities.includes('3-2'));
 off.run("act('link-look',{dataset:{}});dialog.close();act('link-part',{dataset:{value:'web'}});act('link-try',{dataset:{}})");off.flushTimers();assert.ok(model.restoreExpedition(off.saved).activities.includes('3-2'));
 // The optional relay challenge is gone everywhere.
 assert.ok(!a.app.innerHTML.includes('relay'));a.run("act('relay-open',{dataset:{}})");assert.equal(a.run('screen'),'mission');
});
test('the 3D life path shows no extra model notice line',()=>{
 const html=activityView(model.freshExpedition(),{stage:3,step:2,use3d:true});
 assert.match(html,/data-3d="linkrun"/);assert.doesNotMatch(html,/학습용 모형이야|link-run-note/);
});

test('the finale song plays on the certificate screen and while the map finale dialog is open; the village theme returns after',()=>{
 const a=appHarness();a.run("s.adminUnlocked=true;s.introSeen=true;go('map')");assert.equal(a.music.at(-1),'village');
 a.emit('map-finale',{detail:{open:true}});assert.equal(a.music.at(-1),'finale');
 // The victory jingle rings first: the song is held low under it (no timer in this harness, so the hold is released at once).
 assert.deepEqual(a.ducks,['finale-jingle','-finale-jingle']);
 a.run('render()');assert.equal(a.music.at(-1),'finale','a redraw behind the dialog keeps the finale song');
 a.emit('map-finale',{detail:{open:false}});assert.equal(a.music.at(-1),'village');
 a.run("go('ending')");assert.equal(a.music.at(-1),'finale');
 a.run("act('story-outro',{dataset:{}})");assert.equal(a.music.at(-1),null,'the outro film carries the song in its own sound');
 a.run('finishStory()');assert.equal(a.run('screen'),'gallery');assert.equal(a.music.at(-1),'village');
 a.run("s.musicOn=false;go('ending')");assert.equal(a.music.at(-1),null);
});

test('switching sound off stops the line being read and the music at once; voices duck by label, never by volume',()=>{
 const a=appHarness();a.run("s.introSeen=true;go('map')");
 const el="{dataset:{},innerHTML:'',setAttribute(){},title:''}";
 a.run(`act('map-sound',${el})`);assert.equal(a.run('s.soundEnabled'),false);assert.equal(a.run('s.musicOn'),false);assert.equal(a.run('s.voiceOn'),false);
 assert.deepEqual(a.stops,['line','music:true']);assert.equal(a.music.at(-1),null);
 a.run(`act('map-sound',${el})`);assert.equal(a.run('s.soundEnabled'),true);assert.equal(a.run('s.voiceOn'),true);assert.deepEqual(a.stops,['line','music:true'],'switching back on stops nothing');
 // 2026-11-20: voices have their own switch; the effects switch and volume leave them alone.
 a.stops.length=0;a.run("act('sound',{dataset:{}})");assert.deepEqual(a.stops,[],'the effects switch leaves voices and music');assert.equal(a.run('s.voiceOn'),true);
 a.run("act('sound',{dataset:{}})");a.stops.length=0;
 a.run("act('voice-toggle',{dataset:{}})");assert.deepEqual(a.stops,['line'],'the voice switch stops the line only');assert.equal(a.run('s.voiceOn'),false);assert.equal(a.run('s.soundEnabled'),true);
 a.run("act('voice-toggle',{dataset:{}})");assert.equal(a.run('s.voiceOn'),true);a.stops.length=0;
 a.run("s.soundEnabled=false;s.musicOn=false;s.voiceOn=true");a.run(`act('map-sound',${el})`);assert.equal(a.run('s.voiceOn'),false,'the header button turns everything off while any one is on');assert.equal(a.run('s.soundEnabled'),false);
 a.run(`act('map-sound',${el})`);a.stops.length=0;
 a.run("act('music-toggle',{dataset:{}})");assert.deepEqual(a.stops,['music:true']);
 a.stops.length=0;a.inputControl({id:'sound-volume',value:'0',nextElementSibling:{}});assert.deepEqual(a.stops,[],'effects volume 0 leaves the voice');
 const source=readFileSync(new URL('../src/adventure-app.js',import.meta.url),'utf8');
 assert.doesNotMatch(source,/setMusicVolume\([^)]*\*/,'no caller scales the music volume itself any more');
 assert.equal(source.match(/duck:\(\)=>duckMusic\('(popup|npc|broadcast)'\)/g).length,3);
});

test('a newly opened place rings once on the map: not again on a redraw or revisit, and not for the teacher unlock',()=>{
 const a=appHarness({clock:true});a.run("var played=[];playSound=(on,name)=>played.push(name);s.introSeen=true;go('map')");
 a.flushTimers();assert.equal(a.run('played.filter(n=>n.startsWith("unlock")).join()'),'','the places open at load are already known');
 a.run("s.completed=[1];go('map')");a.flushTimers();a.flushTimers();
 assert.equal(a.run('played.filter(n=>n.startsWith("unlock")).join()'),'unlock,unlock-sparkle');
 a.run("render();go('map')");a.flushTimers();a.flushTimers();
 assert.equal(a.run('played.filter(n=>n.startsWith("unlock")).length'),2,'a redraw or revisit stays quiet');
 a.run("s.adminUnlocked=true;go('map')");a.flushTimers();a.flushTimers();
 assert.equal(a.run('played.filter(n=>n.startsWith("unlock")).length'),2,'the full unlock stays quiet');
});

test('after the card-collection jingle the finale skips its victory jingle and holds the song until the jingle has rung out',()=>{
 const a=appHarness({clock:true});a.run("var played=[];playSound=(on,name)=>played.push(name);s.introSeen=true;go('map')");
 a.run("collectionJingleAt=clock()");
 a.emit('map-finale',{detail:{open:true}});
 assert.equal(a.music.at(-1),'village','the song waits while the collection jingle rings');assert.deepEqual(a.ducks,[]);
 a.run("finaleSongAt=0;syncMusic()");assert.equal(a.music.at(-1),'finale');
 a.emit('map-finale',{detail:{open:false}});assert.equal(a.music.at(-1),'village');
 a.run("collectionJingleAt=clock()-COLLECTION_JINGLE_MS-1");a.emit('map-finale',{detail:{open:true}});
 assert.equal(a.music.at(-1),'finale','once the jingle is over the song starts at once');assert.deepEqual(a.ducks,[]);
});

test('a broadcast card is answered by one run along the path; a wrong part stalls and points where to look (item 6)',()=>{
 const a=appHarness();a.run('s='+JSON.stringify(campaignFixture())+';s.discovered=[];openCommission(3,0)');
 assert.match(a.app.innerHTML,/data-broadcast-animal="rabbit"/);
 a.run("act('cast-place',{dataset:{value:'forest'}});act('cast-part',{dataset:{value:'fin'}});act('cast-go',{dataset:{}})");
 assert.match(a.app.innerHTML,/cast-animal stuck/);assert.equal(a.run('feedback.good'),false);assert.doesNotMatch(a.run('feedback.text'),/긴 뒷다리/);
 assert.equal(a.run("requestDraft(s,3,0).answers['rabbit-life']"),'swim','the paired movement follows the part held');
 a.run("act('cast-part',{dataset:{value:'leg'}});act('cast-go',{dataset:{}})");
 assert.match(a.app.innerHTML,/cast-animal at-end go/);assert.doesNotMatch(a.app.innerHTML,/data-action="cast-go"/,'a finished card keeps only the crossed path');
 assert.deepEqual(['rabbit-place','rabbit-body','rabbit-life'].map(k=>a.run(`requestDraft(s,3,0).answers['${k}']`)),['forest','leg','jump']);
 a.run("act('cast-place',{dataset:{value:'nowhere'}})");assert.equal(a.run('cast.place'),'forest','an unknown path is ignored');
});

// 2026-12-26 pass block: a wrong pick locks that question until the evidence the hint names is looked at again.
test('2026-12-26 block: a wrong observation locks its options until that part is looked at again',()=>{
 const a=appHarness();a.run("enter(1)");const id=a.run('OBSERVE_REQUIRED.frog'),i=a.run(`OBSERVATIONS.frog.findIndex(o=>o.id==='${id}')`);
 a.run(`act('inspect',{dataset:{value:'${i}'}});act('observe',{dataset:{id:'${id}',value:'wrong-0'}})`);
 assert.match(a.app.innerHTML,/data-action="observe"[^>]*disabled/);assert.match(a.app.innerHTML,/look-btn" data-action="inspect" data-value="\d"/);
 a.run(`act('observe',{dataset:{id:'${id}',value:'right'}})`);assert.equal(a.run('s.observed.length'),0,'the right option waits for a second look');
 a.run(`act('inspect',{dataset:{value:'${i}'}})`);assert.doesNotMatch(a.app.innerHTML,/data-action="observe"[^>]*disabled/);
 a.run(`act('observe',{dataset:{id:'${id}',value:'right'}})`);assert.deepEqual([...a.run('s.observed')],[id]);
});
test('2026-12-26 block: a wrong comparison locks until both animal photos are looked at again',()=>{
 const a=appHarness();a.run("s.adminUnlocked=true;s.activities.push('1-0','1-1','1-2');stage=1;step=3;s.step[1]=3;enter(1)");
 const q=JSON.parse(a.run('JSON.stringify(COMPARES[1][0])')),wrong=q.options.find(o=>o[0]!==q.answer)[0];
 if(a.run('Boolean(COMPARE_FOCUS[1])'))a.run(`act('compare-focus',{dataset:{value:'${q.key}'}})`);
 a.run(`act('compare-answer',{dataset:{key:'${q.key}',value:'${q.key}-${wrong}'}})`);
 assert.match(a.app.innerHTML,/data-action="compare-answer"[^>]*disabled/);assert.match(a.app.innerHTML,/data-action="compare-look" data-id="duck"/);
 a.run(`act('compare-answer',{dataset:{key:'${q.key}',value:'${q.key}-${q.answer}'}})`);assert.equal(a.run(`s.compares[1]['${q.key}']`),`${q.key}-${wrong}`,'locked until the photos are seen');
 a.run("act('compare-look',{dataset:{id:'duck'}})");assert.equal(a.dialog.open,true);assert.match(a.dialog.innerHTML,/close-dialog/);a.run('dialog.close()');
 assert.match(a.app.innerHTML,/data-action="compare-answer"[^>]*disabled/,'one photo is not enough');
 a.run("act('compare-look',{dataset:{id:'rabbit'}});dialog.close()");assert.doesNotMatch(a.app.innerHTML,/data-action="compare-answer"[^>]*disabled/);
 a.run(`act('compare-answer',{dataset:{key:'${q.key}',value:'${q.key}-${q.answer}'}})`);assert.equal(a.run(`s.compares[1]['${q.key}']`),`${q.key}-${q.answer}`);
});
test('2026-12-26 block: a wrong first sort waits for that animal photo',()=>{
 const a=appHarness();a.run("s.adminUnlocked=true;s.observed=[...Object.values(OBSERVE_REQUIRED)];for(const q of COMPARES[0])s.compares[0][q.key]=q.key+'-'+q.answer;s.activities.push('1-0');stage=1;step=1;s.step[1]=1;enter(1);act('first-criterion',{dataset:{value:'feet'}})");
 a.run("act('first-sort',{dataset:{id:'frog',value:'no'}})");assert.match(a.app.innerHTML,/data-action="first-sort"[^>]*disabled/);
 a.run("act('first-sort',{dataset:{id:'frog',value:'yes'}})");assert.equal(a.run('s.firstSort.answers.frog'),undefined);
 a.run("act('compare-look',{dataset:{id:'frog'}});dialog.close();act('first-sort',{dataset:{id:'frog',value:'yes'}})");assert.equal(a.run('s.firstSort.answers.frog'),'yes');
});
test('2026-12-26 block: a wrong animal waits until the clue it does not fit is looked at again',()=>{
 const a=appHarness({clock:true});a.run("s.adminUnlocked=true;enter(4);act('flashlight-clue',{dataset:{value:'0'}});act('flashlight-clue',{dataset:{value:'1'}})");
 a.run("act('case-animal',{dataset:{id:'frog'}})");a.flushTimers();assert.match(a.run('feedback.text'),/단서와 맞지 않아/);
 assert.match(a.app.innerHTML,/data-action="case-animal"[^>]*disabled/);
 a.run("act('case-animal',{dataset:{id:'duck'}})");a.flushTimers();assert.equal(a.run('s.cases[0].candidate'),'frog');assert.equal(a.run('step'),0);
 const i=a.run("CASES[0].clues.indexOf(s.cases[0].opened.map(x=>clueOf(CASES[0],x)).find(k=>!k.fits.includes('frog')))");
 assert.match(a.app.innerHTML,new RegExp(`look-btn[^"]*" data-action="flashlight-clue" data-value="${i}"`));
 assert.match(a.app.innerHTML,/<button type="button" class="flashlight-note look-btn" data-action="flashlight-clue"/,'the notebook card the hint names opens the clue too');
 a.run(`act('flashlight-clue',{dataset:{value:'${i}'}})`);assert.equal(a.dialog.open,true);a.run('dialog.close()');
 a.run("act('case-animal',{dataset:{id:'duck'}})");a.flushTimers();assert.equal(a.run('step'),1);
});
test('2026-12-26 block: a wrong home or movement waits until the evidence is looked at again',()=>{
 const a=appHarness({clock:true});a.run("s.adminUnlocked=true;Object.assign(s.cases[0],{opened:['place','cover'],grounds:['place','cover'],candidate:CASES[0].animal});s.activities.push('4-0');stage=4;step=1;s.step[4]=1;enter(4)");
 const home=a.run('CASES[0].habitat'),other=a.run(`Object.keys(HABITATS).find(h=>h!=='${home}')`);
 a.run(`act('case-habitat',{dataset:{value:'${other}'}})`);assert.match(a.app.innerHTML,/data-action="case-habitat"[^>]*disabled/);assert.match(a.app.innerHTML,/data-action="case-evidence"/);assert.match(a.app.innerHTML,/case-evidence"[^]*journey-evidence-summary[^]*data-action="case-reason"/,'the look-again button stays above the evidence, clear of where the first answer was pressed');
 a.run(`act('case-habitat',{dataset:{value:'${home}'}})`);assert.equal(a.run('s.cases[0].habitat'),other);
 a.run("act('case-evidence',{dataset:{}})");assert.equal(a.dialog.open,true);a.run('dialog.close()');
 a.run(`act('case-habitat',{dataset:{value:'${home}'}})`);assert.equal(a.run('s.cases[0].habitat'),home);
 const reason=a.run('CASES[0].reason'),miss=a.run(`CASES[0].reasons.find(([r])=>r!=='${reason}')[0]`);
 a.run(`act('case-reason',{dataset:{value:'${miss}'}})`);a.flushTimers();assert.match(a.app.innerHTML,/data-action="case-reason"[^>]*disabled/);
 a.run(`act('case-reason',{dataset:{value:'${reason}'}})`);assert.equal(a.run('s.cases[0].reason'),miss);
 a.run("act('case-evidence',{dataset:{}});dialog.close()");a.run(`act('case-reason',{dataset:{value:'${reason}'}})`);assert.equal(a.run('s.cases[0].reason'),reason);
});
test('2026-12-26 block: a body part that stops on the path waits for the animal video',()=>{
 const a=appHarness();a.run("s.adminUnlocked=true;s.activities.push('3-0','3-1');stage=3;step=2;s.step[3]=2;enter(3)");
 const right=a.run('LINKS.frog.answer[1]'),wrong=a.run(`partOptions('frog').find(o=>o.value!=='${right}').value`);
 a.run(`act('link-part',{dataset:{value:'${wrong}'}});act('link-try',{dataset:{}})`);
 assert.match(a.app.innerHTML,/data-action="link-part"[^>]*disabled/);assert.match(a.app.innerHTML,/data-action="link-look"/);
 a.run(`act('link-part',{dataset:{value:'${right}'}})`);assert.equal(a.run('s.links.frog.body'),wrong);
 a.run("act('link-look',{dataset:{}})");assert.equal(a.dialog.open,true);assert.match(a.dialog.innerHTML,/<video [^>]*src="[^"]*frog/);a.run('dialog.close()');
 a.run(`act('link-part',{dataset:{value:'${right}'}});act('link-try',{dataset:{}})`);assert.equal(a.run('linkDone("frog",s.links.frog)'),true);
});
test('2026-12-26 block: a wrong sort names the bin, never the animals',()=>{
 const a=appHarness({clock:true});a.run("s.adminUnlocked=true;enter(2);for(const id of SORT_ANIMALS)act('sort',{dataset:{id,value:'yes'}})");a.flushTimers();
 const text=a.run('feedback.text'),names=JSON.parse(a.run("JSON.stringify(SORT_ANIMALS.filter(id=>!ANIMALS[id].wings).map(id=>ANIMALS[id].name))"));
 assert.match(text,/O 칸/);for(const n of names)assert.ok(!text.includes(n),n+' is not named');
 assert.deepEqual([...a.run('feedback.wrong')],['zone:yes']);assert.doesNotMatch(a.app.innerHTML,/animal-card answered retry/);assert.match(a.app.innerHTML,/gate gate-yes retry/);
});
test('2026-12-26 block: own-sort request waits for all four and then names the bin only',()=>{
 const a=appHarness();a.run('s='+JSON.stringify(campaignFixture())+";chooseCommission(s,2,0,'reason','wings');claimCommission(s,2,0);openCommission(2,1);chooseCommission(s,2,1,'criterion','legs')");
 a.run("act('pick',{dataset:{ref:'arrival-snail',id:'snail'}});act('place',{dataset:{dropAction:'commission-sort',zone:'yes'}})");assert.equal(a.run('feedback'),null,'one card in is not judged alone');
 a.run("for(const id of ['hen','bat','bee']){act('pick',{dataset:{ref:'arrival-'+id,id}});act('place',{dataset:{dropAction:'commission-sort',zone:'yes'}})}");
 const text=a.run('feedback.text');assert.match(text,/O 칸/);assert.ok(!/달팽이|닭|박쥐|벌/.test(text),text);assert.deepEqual([...a.run('feedback.wrong')],['zone:yes']);
 assert.ok(!/달팽이|닭|박쥐|벌/.test(a.run('campaignHint(s,2,1)')));
});
test('2026-12-26 block: looking again clears the wrong pick, and a locked screen never asks for a pick',()=>{
 const now=a=>a.app.innerHTML.match(/<p class="mission-now">([^<]*)/)[1];
 // comparison: one photo is not enough, so its window must not say "pick again" yet
 const a=appHarness({clock:true});a.run("s.adminUnlocked=true;s.activities.push('1-0','1-1','1-2');stage=1;step=3;s.step[1]=3;enter(1)");
 const q=JSON.parse(a.run('JSON.stringify(COMPARES[1][0])')),wrong=q.options.find(o=>o[0]!==q.answer)[0];
 a.run(`act('compare-answer',{dataset:{key:'${q.key}',value:'${q.key}-${wrong}'}})`);assert.match(now(a),/노란 테두리/);
 a.run("act('compare-look',{dataset:{id:'duck'}})");assert.doesNotMatch(a.dialog.innerHTML,/다시 고르기/);a.run('dialog.close()');
 a.run("act('compare-look',{dataset:{id:'rabbit'}})");assert.match(a.dialog.innerHTML,/다시 고르기/);a.run('dialog.close()');a.flushTimers();
 assert.equal(a.run(`s.compares[1]['${q.key}']`),undefined);assert.equal(a.run('feedback'),null);assert.equal(a.run('lockedKind()'),'');assert.doesNotMatch(now(a),/노란 테두리/);
 // animal, then home and movement
 const b=appHarness({clock:true});b.run("s.adminUnlocked=true;enter(4);act('flashlight-clue',{dataset:{value:'0'}});act('flashlight-clue',{dataset:{value:'1'}});act('case-animal',{dataset:{id:'frog'}})");b.flushTimers();
 assert.doesNotMatch(b.app.innerHTML,/동물을 골라/);b.run("act('flashlight-guess',{dataset:{}})");assert.match(b.dialog.innerHTML,/단서를 다시 보면/,'reopening the small window keeps the lock and says why');b.run('dialog.close()');
 const i=b.run("choiceLock.lock.todo()[0].split(':')[1]");b.run(`act('flashlight-clue',{dataset:{value:'${i}'}});dialog.close()`);b.flushTimers();
 assert.equal(b.run('s.cases[0].candidate'),'');assert.equal(b.run('feedback'),null);assert.match(b.app.innerHTML,/맞는 동물을 골라/);
 b.run("act('case-animal',{dataset:{id:'duck'}})");b.flushTimers();assert.equal(b.run('step'),1);
 const home=b.run('CASES[0].habitat'),reason=b.run('CASES[0].reason');
 b.run(`act('case-habitat',{dataset:{value:Object.keys(HABITATS).find(h=>h!=='${home}')}})`);b.flushTimers();assert.doesNotMatch(b.app.innerHTML,/사는 곳 (다시 )?고르기|골라 줘|골라 봐/);
 b.run("act('case-evidence',{dataset:{}});dialog.close()");b.flushTimers();assert.equal(b.run('s.cases[0].habitat'),'');
 b.run(`act('case-habitat',{dataset:{value:'${home}'}});act('case-reason',{dataset:{value:CASES[0].reasons.find(([r])=>r!=='${reason}')[0]}})`);b.flushTimers();assert.doesNotMatch(b.app.innerHTML,/골라 줘|골라 봐/);
 b.run("act('case-evidence',{dataset:{}});dialog.close()");b.flushTimers();assert.equal(b.run('s.cases[0].reason'),'');assert.equal(b.run('s.cases[0].habitat'),home,'the right home stays');
 // path: the part is put down, so nothing is pushed until a new one is held
 const c=appHarness();c.run("s.adminUnlocked=true;s.activities.push('3-0','3-1');stage=3;step=2;s.step[3]=2;enter(3)");
 c.run(`act('link-part',{dataset:{value:partOptions('frog').find(o=>o.value!==LINKS.frog.answer[1]).value}});act('link-try',{dataset:{}})`);assert.doesNotMatch(c.app.innerHTML,/골라 들/);
 c.run("act('link-look',{dataset:{}});dialog.close()");assert.equal(c.run('s.links.frog.body'),'');assert.equal(c.run('linkTry'),null);
});
test('2026-12-26 block: a lock belongs to one record, so erasing the records or leaving the teacher preview takes it away',()=>{
 const enabled=(a,action)=>{const b=[...a.app.innerHTML.matchAll(new RegExp(`<button[^>]*data-action="${action}"[^>]*>`,'g'))].map(m=>m[0]);assert.ok(b.length,action+' is on screen');assert.ok(b.every(x=>!/disabled/.test(x)),action+' can be pressed');assert.doesNotMatch(a.app.innerHTML,/look-note/);};
 const lockAnimal="s.adminUnlocked=true;enter(4);act('flashlight-clue',{dataset:{value:'0'}});act('flashlight-clue',{dataset:{value:'1'}});act('case-animal',{dataset:{id:'frog'}})";
 const again="s.adminUnlocked=true;enter(4);act('flashlight-clue',{dataset:{value:'0'}});act('flashlight-clue',{dataset:{value:'1'}})";
 // wrong and locked, then the records are erased: the next child meets the same activity open
 const a=appHarness({clock:true});a.run(lockAnimal);a.flushTimers();assert.equal(a.run('lockedKind()'),'case-animal');
 a.run("act('reset',{dataset:{}})");a.flushTimers();a.run(again);a.flushTimers();assert.equal(a.run('lockedKind()'),'');enabled(a,'case-animal');
 // the forest part, the first hint of a comparison and the path's stop message are not handed on either
 const o=appHarness();o.run("enter(1);act('observe',{dataset:{id:'frog-skin',value:'wrong-0'}})");assert.match(o.app.innerHTML,/look-note/);
 o.run("compareMisses['0:common']=1;linkTry={id:'frog',part:'fin'};pinned.add('frog-eye');act('reset',{dataset:{}});enter(1)");enabled(o,'observe');
 assert.deepEqual(JSON.parse(o.run("JSON.stringify([view().relook,linkTry,Object.keys(compareMisses),[...pinned]])")),[null,null,[],[]]);
 // a teacher's wrong pick in the preview does not lock the student, whose own record stays as it was
 const t=appHarness({clock:true});t.run("s.adminUnlocked=true;s.cases[0].opened=['place','cover'];s.step[4]=0;act('admin',{dataset:{}});dialog.close()");t.run(lockAnimal);t.flushTimers();assert.equal(t.run('lockedKind()'),'case-animal');
 t.run("act('preview-end',{dataset:{}});enter(4)");t.flushTimers();assert.equal(t.run('lockedKind()'),'');assert.equal(t.run('s.cases[0].candidate'),'');enabled(t,'case-animal');
});

for(const three of [false,true])for(const secondMiss of [false,true]){
 test(`rechecking each specimen survives switching tabs (3D=${three}, both missed=${secondMiss})`,()=>{
  const a=appHarness({clock:true,three});
  const answer=(id,value)=>a.run(`act('observe',{dataset:{id:'${id}',value:'${value}'}})`);
  const tab=id=>a.run(`act('animal-tab',{dataset:{id:'${id}'}})`);
  const inspect=id=>a.run(`act('inspect',{dataset:{value:String(OBSERVATIONS[s.activeAnimal].findIndex(o=>o.id==='${id}'))}})`);
  a.run('enter(1)');
  answer('frog-skin','wrong-0');
  tab('crab');
  assert.doesNotMatch(a.app.innerHTML,/data-action="observe"[^>]*disabled/);
  if(secondMiss){
   answer('crab-shell','wrong-0');
   tab('frog');
   assert.match(a.app.innerHTML,/data-action="observe"[^>]*disabled/);
   tab('crab');inspect('crab-shell');
  }
  answer('crab-shell','right');a.flushTimers();
  assert.equal(a.run('s.activeAnimal'),'frog');
  assert.match(a.app.innerHTML,/data-action="observe"[^>]*disabled/);
  answer('frog-skin','right');
  assert.deepEqual([...a.run('s.observed')],['crab-shell']);
  inspect('frog-skin');answer('frog-skin','right');answer('frog-skin','right');a.flushTimers();
  const saved=model.restoreExpedition(a.saved);
  assert.deepEqual(saved.observed,['crab-shell','frog-skin']);
  assert.equal(saved.observeTries['frog-skin'],'helped');
  assert.equal(saved.observeTries['crab-shell'],secondMiss?'helped':'first');
  assert.deepEqual(saved.activities,['1-0']);
  assert.equal(a.run('step'),1);
 });
}

test('pond film → one drawing and intro page → exhibition and final challenge',()=>{
 const a=appHarness(),tap=action=>{
   assert.ok(a.app.innerHTML.split('mission-footer').at(-1).includes('data-action="'+action+'"'),action+' is in the footer');
   a.run("act('"+action+"',{dataset:{}})");
 };
 a.run("s.adminUnlocked=true;enter(5);Object.assign(s.designs[0],{feature:'web',structure:'wide',spot:'toe',name:'물살 신발'})");
 tap('advance');
 assert.match(a.app.innerHTML,/swimmer-web\.mp4/);
 assert.doesNotMatch(a.app.innerHTML,/class="design-options"/);
 a.run("act('swim-continue',{dataset:{}});act('close-dialog',{dataset:{}})");
 assert.match(a.app.innerHTML,/전시관에 보내기/);
 assert.match(a.app.innerHTML,/내 발명 그리기<\/span><b>3\/3/);
 assert.doesNotMatch(a.app.innerHTML,/작품 소개하기|studio-assist|studio-sample|studio-inspiration|studio-showcase/);
 assert.equal((a.app.innerHTML.match(/data-studio-field="/g)||[]).length,2);
 a.run("s.studio.title='내 발명';s.studio.strokes=[{color:'#294b3e',width:10,points:[{x:10,y:30},{x:80,y:55}]}]");
 tap('advance');
 assert.equal(a.run('step'),2);assert.equal(a.run('s.studioRecord'),null);
 assert.equal(a.run("s.activities.includes('5-2')"),false);
 a.run("s.studio.purpose='오리처럼 물을 밀어요'");
 tap('advance');assert.equal(a.run('s.studioRecord.title'),'내 발명');
 assert.ok(a.run('s.completed.includes(5)'));assert.equal(a.run('commissionIndex'),2);
 assert.match(a.dialog.innerHTML,/마지막 도전 시작/);
 const kept=model.restoreExpedition(a.saved);assert.equal(kept.studioRecord.title,'내 발명');
 assert.equal(kept.studioRecord.strokes.length,1);
 assert.equal(kept.studioRecord.purpose,'오리처럼 물을 밀어요');
 assert.equal(kept.studioRecord.audience,'');assert.equal(kept.studioRecord.inspiration,'');
 assert.deepEqual(kept.activities,['5-0','5-1','5-2','5-3']);
});
test('pond replay reopens the film on explicit request and leaves the drawing usable without another reward',()=>{
 const a=appHarness();
 a.run("s.adminUnlocked=true;enter(5);Object.assign(s.designs[0],{feature:'web',structure:'wide',spot:'toe',name:'물살 신발'});advance();act('swim-continue',{dataset:{}});act('close-dialog',{dataset:{}});go('map');enter(5,true);advance()");
 assert.match(a.app.innerHTML,/보관된 작품/);
 a.run("act('swim-continue',{dataset:{}})");
 assert.ok(a.dialog.open);assert.match(a.dialog.innerHTML,/그림 그리기로/);
 assert.match(a.app.innerHTML.split('mission-footer').at(-1),/data-action="advance"/);
 assert.equal(a.run("s.activities.filter(id=>id.startsWith('5-')).length"),2);
});
test('a physically working fin with an unrelated animal feature leads back to the feature picker',()=>{
 const a=appHarness();
 a.run("s.adminUnlocked=true;enter(5);Object.assign(s.designs[0],{feature:'fur',structure:'wide',spot:'toe',name:'물살 신발'});advance()");
 assert.match(a.app.innerHTML,/특징 다시 고르기/);assert.doesNotMatch(a.app.innerHTML,/swim-continue/);
 a.run("act('swim-retry',{dataset:{}})");
 assert.match(a.app.innerHTML,/class="design-options"/);assert.equal(a.run('nextWorkshopDesign()'),'feature');
 a.run("act('design-choice',{dataset:{key:'feature',value:'web'}});advance();act('swim-continue',{dataset:{}})");
 assert.equal(a.run('step'),2);assert.equal(a.dialog.open,true);
});

test('an older workshop introduction resumes in the one-page editor with its answers and art intact',()=>{
 const saved=campaignFixture();
 saved.step[5]=3;
 saved.studio={title:'내 & 신발',audience:'동생',purpose:'눈에서 걸어요',inspiration:'토끼 발',strokes:[{points:[{x:30,y:55}]}]};
 const a=appHarness({storedRecord:JSON.stringify(saved)});
 a.run("s.adminUnlocked=true;enter(5)");
 assert.equal(a.run('step'),2);
 assert.match(a.app.innerHTML,/내 &amp; 신발/);assert.match(a.app.innerHTML,/눈에서 걸어요/);
 assert.doesNotMatch(a.app.innerHTML,/data-studio-field="(audience|inspiration)"|data-studio-assist/);
 a.run("advance()");
 const restored=model.restoreExpedition(a.saved);
 assert.equal(restored.studioRecord.strokes.length,1);
 assert.equal(restored.studioRecord.audience,'동생');assert.equal(restored.studioRecord.inspiration,'토끼 발');
 assert.equal(restored.activities.length,25);
});
