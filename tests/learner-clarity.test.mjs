import {test} from 'node:test';
import assert from 'node:assert/strict';
import {freshExpedition,restoreExpedition,DISCOVERIES,DOME_ZONES,discoveryCaption,domeCaption,motionOpen,observeTry,observeSummary,taskMistake,collectedAnimals} from '../src/expedition.js';
import {motionView} from '../src/inquiry-views.js';
import {MOTIONS} from '../src/inquiry.js';
import {researchLines} from '../src/research-report.js';
import {page,settingsContent} from '../src/shell-views.js';
import {campaignFixture} from './fixtures/campaign-state.mjs';

const text=html=>html.replace(/<[^>]+>/g,' ');

test('chapter 3 asks where the animal moves before the clip opens, then tags the prediction',()=>{
 const s=freshExpedition(),rabbit=DISCOVERIES.find(d=>d.animal==='rabbit');s.discovered.push(rabbit.id);
 assert.equal(motionOpen(s,'rabbit'),false);
 assert.doesNotMatch(discoveryCaption(s,rabbit),/뒷다리/);assert.match(discoveryCaption(s,rabbit),/숲과 들에서 토끼가 움직이고 있어/);
 assert.doesNotMatch(domeCaption(s,DOME_ZONES.dry),/발바닥/);
 const before=motionView('rabbit',{motionPrediction:undefined});
 for(const frame of MOTIONS.rabbit.frames)assert.ok(!before.includes(frame),`caption or label leaks “${frame}”`);
 assert.doesNotMatch(before,/긴 뒷다리의 움직임 관찰 영상/);
 assert.doesNotMatch(before,/뒷다리를 굽혀 준비하는 순간/);
 // Before a pick: two options from MOTIONS.guess, no player, no prediction tag yet.
 assert.match(before,/data-action="motion-predict"/);assert.match(before,/긴 뒷다리/);assert.match(before,/>귀</);
 assert.doesNotMatch(before,/<video|data-action="motion-capture"|내 예상/);
 const playing=motionView('rabbit',{motionPrediction:'part',motionPlaying:true});assert.doesNotMatch(playing,/뒷다리를 굽혀/,'the frame caption waits until the clip is watched or photographed');
 s.inquiry.motionPredictions.rabbit='other';
 assert.equal(motionOpen(s,'rabbit'),false,'a prediction alone keeps the answer hidden');assert.doesNotMatch(discoveryCaption(s,rabbit),/뒷다리로 뛰어다녔어/);
 s.inquiry.motion.rabbit=1;assert.equal(motionOpen(s,'rabbit'),true);assert.match(discoveryCaption(s,rabbit),/뒷다리로 뛰어다녔어/);delete s.inquiry.motion.rabbit;
 const after=motionView('rabbit',{motionPrediction:'other'});assert.doesNotMatch(after,/data-action="motion-predict"/);assert.match(after,/내 예상 <b>귀<\/b>/);assert.match(after,/전시 사진 찍기/);assert.match(after,/data-action="motion-fullscreen"/);
 // After a photo: the card keeps the prediction and says whether the moving part shows; any moment still counts.
 const photo={dataURL:'data:image/webp;base64,AAAA',width:480,height:270,time:.5,duration:5};
 const off=motionView('rabbit',{motionPrediction:'other',motionPhoto:photo,motionEvidence:{frame:2,phase:80,source:'video'}},1);
 assert.match(off,/예상과 달라/);assert.match(off,/긴 뒷다리가 움직이고 난 뒤야\. 다시 찍어 볼까\?/);
 const on=motionView('rabbit',{motionPrediction:'part',motionPhoto:photo,motionEvidence:{frame:MOTIONS.rabbit.target,phase:5,source:'video'}},1);
 assert.match(on,/예상대로/);assert.match(on,/움직이는 긴 뒷다리가 잘 보여/);
 const early=motionView('frog',{motionPhoto:photo,motionEvidence:{frame:0,phase:5,source:'video'}},1);
 assert.match(early,/아직 뒷다리와 물갈퀴가 움직이기 전이야/);assert.doesNotMatch(early,/내 예상/);assert.doesNotMatch(after,/data-action="motion-frame"/);
 // Reload keeps the same reveal state: a saved prediction alone stays hidden, a saved photo record opens it.
 assert.equal(motionOpen(restoreExpedition(JSON.stringify(s)),'rabbit'),false);s.inquiry.motion.rabbit=1;assert.equal(motionOpen(restoreExpedition(JSON.stringify(s)),'rabbit'),true);
 // A record from an older save (motion without a saved prediction) counts as already observed.
 const old=freshExpedition();old.inquiry.motion.frog=1;assert.equal(motionOpen(restoreExpedition(JSON.stringify(old)),'frog'),true);
});

test('unfinished chapter 3 hints, the notebook, the tool and the report do not name the moving part early',()=>{
 const s=freshExpedition();s.adminUnlocked=true;for(const d of DISCOVERIES.slice(0,3))s.discovered.push(d.id);
 const hint=taskMistake(s,3,0).text;assert.doesNotMatch(hint,/예상|순간/);assert.match(hint,/영상을 재생하고 전시 사진 한 장/);
 assert.ok(!collectedAnimals(s).includes('marine'),'a found animal joins the notebook after the prediction');
 const report=researchLines(s).join('\n');assert.doesNotMatch(report,/지느러미로 바닷물/);
 s.inquiry.motionPredictions.marine='part';assert.ok(!collectedAnimals(s).includes('marine'),'a prediction alone does not add it');s.inquiry.motion.marine=0;assert.ok(collectedAnimals(s).includes('marine'),'the photo adds it');delete s.inquiry.motion.marine;
 assert.match(taskMistake(s,3,0).text,/바다 물고기: 영상을 재생하고 전시 사진 한 장을 찍어 봐/);
});

test('observation tries survive reload; older observations stay unknown instead of guessed',()=>{
 const s=freshExpedition();s.observed=['frog-eye','frog-leg','crab-eye'];s.observeTries={'frog-eye':'first','frog-leg':'helped','bogus':'first','crab-leg':'maybe'};
 const back=restoreExpedition(JSON.stringify(s));
 assert.deepEqual(back.observeTries,{'frog-eye':'first','frog-leg':'helped'});
 assert.equal(observeTry(back,'crab-eye'),'unknown');assert.deepEqual(observeSummary(back),{first:1,helped:1,unknown:1});
 const legacy=JSON.parse(JSON.stringify(s));delete legacy.observeTries;
 assert.deepEqual(observeSummary(restoreExpedition(JSON.stringify(legacy))),{first:0,helped:0,unknown:3});
 const report=researchLines(back).join('\n');
 assert.match(report,/머리 위쪽에 튀어나온 눈이 있어\. \(★ 한 번에 찾았어\)/);
 assert.match(report,/다시 보고 찾았어/);assert.match(report,/이전 기록이라 알 수 없는 문항 1개/);
 assert.match(report,/자루 끝에 달린 눈이 있어\.$/m,'an unknown try adds no guessed label to its line');
});

test('teacher guide keeps the three standards without the removed assessment section or preamble',()=>{
 const html=text(settingsContent(campaignFixture()));
 assert.doesNotMatch(html,/학습 확인 기준|이 기기의 관찰 기록|2022 개정|수업·토론·후속 평가/);
 for(const code of ['4과02-01','4과02-02','4과02-03'])assert.ok(html.includes(code));
 assert.match(html,/교사용 도구/);
});

test('travel buttons pick 으로/로 by the last sound of the place name',()=>{
 const s=campaignFixture();s.campaign.grandfathered=[1,2];
 const v={screen:'map',stage:3,step:0,selectedStage:3,arrived:true,mapZoom:1,canGoBack:false};
 const html=page(s,v);assert.match(html,/생태의 물가로 가기/);assert.doesNotMatch(html,/물가으로/);
});

test('the map corner button points to the next recommended place',()=>{
 const s=campaignFixture();s.adminUnlocked=true;
 const html=page(s,{screen:'map',stage:1,step:0,selectedStage:5,arrived:false,mapZoom:1,canGoBack:false});
 const corner=html.match(/<div class="map-next">([\s\S]*?)<p id="travel-text"/)[1];
 assert.match(text(corner),/분류의 정원으로 가기/);assert.match(corner,/data-action="map-select" data-id="2"/);
});

test('the frog path hint asks for a body part, then points back at the clip without naming the part',()=>{
 const s=freshExpedition();assert.equal(taskMistake(s,3,2).text,'몸 부분 하나를 골라 들고 길을 지나가 봐.');
 s.links.frog={body:'fin'};const m=taskMistake(s,3,2);assert.equal(m.text,'영상에서 개구리가 어느 몸 부분으로 움직였는지 떠올려 봐.');assert.deepEqual(m.wrong,['link:body']);assert.doesNotMatch(m.text,/물갈퀴/);
 s.links.frog={body:'web'};assert.equal(taskMistake(s,3,2).text,'고른 몸 부분으로 길 끝까지 지나가 봐.');
 s.links.frog={environment:'pond',body:'web',life:'swim'};assert.equal(taskMistake(s,3,2),null);
});
