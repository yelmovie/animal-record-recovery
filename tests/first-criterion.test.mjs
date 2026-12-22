import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {freshExpedition,restoreExpedition,claimTask,taskReady,OBSERVE_REQUIRED,COMPARES,ANIMALS,FIRST_SORT,FIRST_SORT_ANIMALS,FIRST_REASON_MAX,firstReason,firstSortSplits,firstSortStep,firstSortDone,chooseFirstCriterion,placeFirstSort,claimFirstSort,normalizeFirstSort} from '../src/expedition.js';
import {activityView} from '../src/mission-views.js';
import {page} from '../src/shell-views.js';
const mapView=(s,v)=>page(s,{screen:'map',stage:1,step:0,arrived:false,mapZoom:1,canGoBack:false,...v});
import {galleryView} from '../src/campaign-views.js';
import {inspectRecord} from '../src/record-storage.js';
import {campaignFixture} from './fixtures/campaign-state.mjs';
import {campaignDraft,chooseCommission,claimCommission,missionRows} from '../src/campaign.js';

const compared=()=>{const s=freshExpedition();s.observed.push(OBSERVE_REQUIRED.frog,OBSERVE_REQUIRED.crab);claimTask(s,1,0);for(const q of COMPARES[0])s.compares[0][q.key]=`${q.key}-${q.answer}`;s.stage=1;s.step[1]=1;return s;};
const view=(s,extra={})=>({stage:1,step:1,feedback:null,picked:null,...extra});
const sortBy=(s,key)=>{chooseFirstCriterion(s,key);for(const id of FIRST_SORT_ANIMALS)placeFirstSort(s,id,FIRST_SORT[key].yes.includes(id)?'yes':'no');};

test('the first criterion offers 발 · 부리 · 몸 덮개 and each one matches what the two animals show',()=>{
 assert.deepEqual(Object.values(FIRST_SORT).map(c=>c.word),['발','부리','몸 덮개']);
 assert.deepEqual(FIRST_SORT_ANIMALS,['frog','crab']);
 assert.deepEqual(FIRST_SORT.feet.yes,FIRST_SORT_ANIMALS.filter(id=>ANIMALS[id].web));
 assert.deepEqual(FIRST_SORT.cover.yes,FIRST_SORT_ANIMALS.filter(id=>ANIMALS[id].cover==='껍데기'));
 assert.equal(firstSortSplits('feet'),true);assert.equal(firstSortSplits('cover'),true);
 assert.equal(firstSortSplits('bill'),false,'neither animal has a bill, so it cannot be the criterion');
 for(const c of Object.values(FIRST_SORT))for(const id of FIRST_SORT_ANIMALS)assert.ok(c.clues[id],'every animal has a clue to show on the exhibit card');
 for(const key of ['feet','cover'])assert.ok(FIRST_SORT[key].because.length>=2&&FIRST_SORT[key].because.length<=FIRST_REASON_MAX);
});

test('criterion → same-criterion O/X → one-line reason, in that order',()=>{
 const s=compared();
 assert.equal(firstSortStep(s),'criterion');
 assert.equal(placeFirstSort(s,'frog','yes'),null,'nothing can be sorted before a criterion is chosen');
 assert.equal(chooseFirstCriterion(s,'colour'),false);
 assert.equal(chooseFirstCriterion(s,'cover'),true);assert.equal(firstSortStep(s),'sort');
 assert.equal(placeFirstSort(s,'frog','yes'),'wrong');assert.deepEqual(s.firstSort.answers,{},'a pick that does not match the body is not kept');
 assert.equal(placeFirstSort(s,'duck','yes'),null);
 assert.equal(placeFirstSort(s,'frog','no'),'right');assert.equal(placeFirstSort(s,'crab','yes'),'right');
 assert.equal(firstSortStep(s),'reason');
 assert.equal(claimFirstSort(s),false,'an empty reason is not a record');
 s.firstSort.reason=' 가 ';assert.equal(claimFirstSort(s),false);
 s.firstSort.reason='  게만 단단한\n껍데기가   있어서  ';
 assert.equal(claimFirstSort(s),true);
 assert.deepEqual(s.firstSort,{criterion:'cover',answers:{frog:'no',crab:'yes'},reason:'게만 단단한 껍데기가 있어서',done:true});
 assert.equal(firstSortStep(s),'done');
 assert.equal(chooseFirstCriterion(s,'feet'),false,'a finished record is not rewritten');
 assert.equal(placeFirstSort(s,'frog','yes'),null);assert.equal(claimFirstSort(s),false,'a second press changes nothing');
});

test('a criterion that leaves both animals in X sends the learner back to choose',()=>{
 const s=compared();sortBy(s,'bill');
 assert.equal(firstSortStep(s),'split');s.firstSort.reason='둘 다 없어서';
 assert.equal(claimFirstSort(s),false);
 chooseFirstCriterion(s,'feet');assert.deepEqual(s.firstSort,{criterion:'feet',answers:{},reason:'',done:false},'a new criterion starts its own sort');
});

test('the reason is one line of at most 40 letters',()=>{
 assert.equal(firstReason('a\r\nb\tc'),'a b c');assert.equal(firstReason('가'.repeat(60)).length,FIRST_REASON_MAX);
 assert.equal(firstReason(null),'');assert.equal(firstReason(12),'');
});

test('the record survives a reload, and damaged or missing fields fall back safely',()=>{
 const s=compared();sortBy(s,'feet');s.firstSort.reason='개구리만 물갈퀴가 있어서';claimFirstSort(s);
 assert.deepEqual(restoreExpedition(JSON.stringify(s)).firstSort,s.firstSort);
 assert.equal(inspectRecord(JSON.stringify(s)).status,'ok');
 const draft=compared();chooseFirstCriterion(draft,'cover');placeFirstSort(draft,'crab','yes');draft.firstSort.reason='게만 ';
 assert.deepEqual(restoreExpedition(JSON.stringify(draft)).firstSort,{criterion:'cover',answers:{crab:'yes'},reason:'게만 ',done:false},'a half-written record comes back as it was');
 const blank={criterion:'',answers:{},reason:'',done:false};
 for(const bad of [undefined,null,'x',[],{criterion:'colour',done:true},{criterion:'__proto__'}])assert.deepEqual(normalizeFirstSort(bad),blank);
 assert.deepEqual(normalizeFirstSort({criterion:'bill',answers:{frog:'no',crab:'no'},reason:'둘 다 없어서',done:true}).done,false,'a criterion that does not split is never a finished record');
 assert.deepEqual(normalizeFirstSort({criterion:'cover',answers:{frog:'yes',crab:'yes',duck:'yes'},reason:'<b>x</b>'.repeat(20),done:true}),{criterion:'cover',answers:{crab:'yes'},reason:'<b>x</b>'.repeat(20).slice(0,FIRST_REASON_MAX),done:false});
});

test('saves from before this record keep every finished activity',()=>{
 const old=campaignFixture(),before=JSON.parse(JSON.stringify(old));delete before.firstSort;
 const back=restoreExpedition(JSON.stringify(before));
 assert.deepEqual(back.activities,old.activities);assert.deepEqual(back.completed,old.completed);
 assert.deepEqual(back.firstSort,{criterion:'',answers:{},reason:'',done:false});
 assert.equal(inspectRecord(JSON.stringify(before)).status,'ok');
 assert.equal(taskReady(back,1,1),true,'the counted task is still the two comparison answers');
 assert.equal(claimTask(compared(),1,1).ok,true,'task rules and counts are unchanged');
});

test('the comparison panel walks through the three steps with tap-only controls',()=>{
 const s=compared();
 let html=activityView(s,view(s));
 assert.match(html,/무엇을 보고 나눌까\?/);
 for(const key of Object.keys(FIRST_SORT))assert.match(html,new RegExp(`data-action="first-criterion" data-value="${key}"`));
 assert.doesNotMatch(html,/data-drag/);
 chooseFirstCriterion(s,'cover');html=activityView(s,view(s));
 assert.match(html,/단단한 껍데기로 덮여 있나요\?/);
 for(const id of FIRST_SORT_ANIMALS)for(const value of ['yes','no'])assert.match(html,new RegExp(`data-id="${id}" data-value="${value}"`));
 assert.equal((html.match(/data-action="first-sort"/g)||[]).length,4);
 placeFirstSort(s,'frog','no');placeFirstSort(s,'crab','yes');html=activityView(s,view(s));
 assert.match(html,/<label for="first-reason">이렇게 나눈 이유를 한 줄로 써 줘<\/label>/);
 assert.doesNotMatch(html,/first-sort-help|aria-describedby/,'the placeholder and the two buttons already say how to answer');
 assert.match(html,new RegExp(`<input id="first-reason" class="" type="text" maxlength="${FIRST_REASON_MAX}"`));
 assert.match(activityView(s,view(s,{feedback:{text:'x',good:false,wrong:['first:reason']}})),/<input id="first-reason" class="retry"/,'an empty reason points at the field itself');
 assert.match(html,/data-action="first-reason-fill"/);assert.match(html,/data-action="first-reason-done"/);assert.match(html,/data-action="first-criterion-reset"/,'the learner can still change the criterion');
 assert.match(html,/내 기준 <b>몸 덮개<\/b> · O 게 · X 개구리/);
 s.firstSort.reason='"><img src=x onerror=1>';html=activityView(s,view(s));
 assert.doesNotMatch(html,/<img src=x/,'typed text is escaped');
 s.firstSort.reason='게만 단단한 껍데기가 있어서';claimFirstSort(s);html=activityView(s,view(s));
 assert.match(html,/같은 점과 다른 점을 찾았어!/);assert.match(html,/<li><b>내 기준<\/b> 몸 덮개 · 게만 단단한 껍데기가 있어서<\/li>/);
});

test('a criterion that does not split says why and offers the others again',()=>{
 const s=compared();sortBy(s,'bill');const html=activityView(s,view(s));
 assert.match(html,/부리만으로는 나뉘지 않아/);assert.match(html,/두 동물 모두 X 칸이야/);
 assert.match(html,/data-action="first-criterion" data-value="cover"/);
 assert.match(html,/data-value="bill" aria-pressed="false" disabled/,'the criterion that did not split cannot be picked again');
});

test('later comparisons and the questions before the criterion are unchanged',()=>{
 const s=compared();s.compares[0]={};
 assert.match(activityView(s,view(s)),/같은 점은\?/);assert.doesNotMatch(activityView(s,view(s)),/first-criterion/);
 const later=campaignFixture();assert.doesNotMatch(activityView(later,{stage:1,step:3,feedback:null,picked:null}),/first-criterion/);
});

test('village first screen: one large call to action for a brand-new record',()=>{
 const s=freshExpedition();s.introSeen=true;
 const html=mapView(s,{selectedStage:1,questOpen:false});
 assert.match(html,/class="map-page[^"]*\bmap-first\b/);
 const corner=html.slice(html.indexOf('class="map-next"'),html.indexOf('id="travel-text"'));
 assert.match(corner,/data-action="map-select" data-id="1"/);assert.match(corner,/관찰의 숲에서 단서 찾기/);
 assert.equal((corner.match(/class="btn primary/g)||[]).length,1,'exactly one primary button');
 const css=readFileSync(new URL('../src/stage-map.css',import.meta.url),'utf8');
 assert.match(css,/\.map-page\.map-first :is\(\.map-direction, \.map-camera-tools\) \{ display: none; \}/);
 s.observed.push(OBSERVE_REQUIRED.frog);
 assert.doesNotMatch(mapView(s,{selectedStage:1,questOpen:false}),/class="map-page[^"]*\bmap-first\b/,'the walking pad returns with the first record');
 const preview=freshExpedition();preview.adminUnlocked=true;
 assert.doesNotMatch(mapView(preview,{selectedStage:1,questOpen:false}),/class="map-page[^"]*\bmap-first\b/);
});

function restored(){const s=campaignFixture();
 for(const st of [1,2])for(const index of [0,1]){campaignDraft(s,st,index);if(st===2&&index===1)chooseCommission(s,st,index,'criterion','legs');for(const r of missionRows(s,st,index))chooseCommission(s,st,index,r.key,r.answer);assert.equal(claimCommission(s,st,index).ok,true);}
 return s;}
test('exhibit cards keep the criterion, the clues and the reason together',()=>{
 const s=restored();
 assert.doesNotMatch(galleryView(s),/museum-first-sort/,'no card without a record');
 sortBy(s,'feet');s.firstSort.reason='개구리만 <물갈퀴>가 있어서';claimFirstSort(s);
 const html=galleryView(s),card=html.slice(html.indexOf('museum-first-sort'));
 assert.match(card,/내가 정한 첫 기준 · 발/);assert.match(card,/발가락 사이에 물갈퀴가 있나요\?/);
 assert.match(card,/<dt>단서<\/dt><dd><b>개구리<\/b> 발가락 사이에 물갈퀴가 있어<\/dd><dd><b>게<\/b> 물갈퀴 없이 집게다리와 걷는 다리가 있어<\/dd>/);
 assert.match(card,/<dt>이유<\/dt><dd>개구리만 &lt;물갈퀴&gt;가 있어서<\/dd>/);
 assert.ok(html.indexOf('museum-first-sort')<html.indexOf('museum-room-2'),'the card hangs in the first room');
 assert.match(html,/data-action="first-gallery" aria-pressed="false" data-off="내가 정한 첫 기준 · 발" data-on="주민 부탁 전시 보기">내가 정한 첫 기준 · 발</,'beside request displays the card swaps in through its button');
 assert.match(readFileSync(new URL('../src/gallery.css',import.meta.url),'utf8'),/\.museum-exhibit:not\(\.first-view\) > \.museum-first-sort:has\(~ \.museum-display\) \{ display: none; \}/,'the card never shares the screen with request displays');
 assert.match(readFileSync(new URL('../src/gallery.css',import.meta.url),'utf8'),/@media \(min-width: 701px\) and \(max-width: 820px\) \{\s*#app #main\.museum-page \.museum-exhibit:is\(\.first-view, :not\(:has\(> \.museum-first-sort ~ \.museum-display\)\)\) > \.museum-first-sort \{ grid-row: span 2; \}/,'alone on a narrow portrait room the card takes both display rows');
 assert.match(html,/다리가 있나요\?<\/p><dl class="museum-clues"><div><dt>단서<\/dt><dd><b>O 칸<\/b> 닭 · 박쥐 · 벌<\/dd><dd><b>X 칸<\/b> 달팽이<\/dd>/,'the own-sort card lists its groups beside the criterion');
 const early=compared();sortBy(early,'cover');early.firstSort.reason='게만 껍데기가 있어서';claimFirstSort(early);
 assert.match(galleryView(early),/museum-first-sort/,'the card is there before any request is answered');assert.doesNotMatch(galleryView(early),/first-gallery/,'no button while the card is the only display');
});
