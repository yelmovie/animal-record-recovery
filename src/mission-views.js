import {shuffled} from './choice-order.js';
import {flashlightCaseView} from './flashlight.js';
import {anatomy,sourceView,motionView} from './inquiry-views.js';
import {motionVideoURL} from './motion-video.js';
import {SCAN_3D,ANIMALS,OBSERVATIONS,OBSERVE_PAIRS,OBSERVE_REQUIRED,nextObservation,COMPARES,COMPARE_FOCUS,compareDone,FIRST_SORT,FIRST_SORT_ANIMALS,FIRST_REASON_MAX,firstSortStep,firstSortDone,observeTry,SORT_ANIMALS,HABITATS,DOME_ZONES,DISCOVERIES,LINKS,linkAnimal,FEATURES,STRUCTURES,PROBLEMS,PRODUCTS,CRITERIA,OWN_CRITERIA,OPINION_CRITERIA,OBSERVABLE,CAUSES,researcherAnswers,disagreements,testDesign,discoveryCaption,domeCaption} from './expedition.js';
import {art,animal,icon,sprite,btn,choice,esc,off,withParticle} from './presentation.js';
import {assetURL,workshopSprite,swimArtwork} from './assets.js';
import {studioView} from './studio-views.js';
import {conceptButton} from './concept-video.js';
import {activityUnlocked} from './concepts.js';
import {motionStrip} from './animal-motion.js';
import {COURSE,partOptions,partPower,linkDone,stuckReason,bodyPartCard} from './link-course.js';
import {relayView} from './relay-views.js';

export const INSTRUCTIONS={
  1:['개구리와 게의 몸 표면을 보고, 동물마다 설명 하나를 골라 봐.','두 동물의 같은 점과 다른 점을 하나씩 골라 봐.','오리와 토끼의 몸을 덮은 것을 살펴보고 설명 하나씩 골라 봐.','두 동물의 같은 점과 다른 점을 하나씩 골라 봐.','박쥐와 참새의 날개를 보고, 무엇으로 되어 있는지 골라 봐.','무엇을 견줄지 하나 고르고, 맞는 설명을 골라 봐.','거미와 개미의 다리를 세어 보고 설명 하나씩 골라 봐.','무엇을 견줄지 하나 고르고, 맞는 설명을 골라 봐.'],
  2:['동물 카드를 누른 뒤 놓을 O·X 칸을 눌러 봐. 끌어 놓아도 돼.','연구원 세 명의 결과가 왜 다를까? 기준을 고쳐 다시 검증해 봐.','낱말로 나만의 질문을 만들고, 동물 카드를 눌러 O·X 칸에 놓아 봐. 끌어 놓아도 돼.','내 기준을 검증하고, 날개 기준과 비교해 봐.'],
 3:['어느 부분으로 움직일지 예상하고, 영상을 재생해 전시관에 보낼 사진 한 장을 찍어 봐.','새 동물도 예상한 뒤 영상을 재생하고, 마음에 드는 순간을 전시 사진으로 남겨 봐.','개구리가 헤엄칠 때 쓰는 몸 부분을 골라 들고 길을 지나가 봐.','게가 걸어갈 때 쓰는 몸 부분을 골라 들고 길을 지나가 봐.','길마다 그곳에서 만난 동물을 골라 네 곳을 끝까지 지나가 봐.'],
  4:['반짝이는 단서를 눌러 보고, 어떤 동물인지 골라 봐.','발견한 풍경을 떠올리며 동물의 집을 골라 주고, 움직이는 방법을 눌러 봐.','새로운 동물이 숨어 있어. 빛을 비춰 특징을 발견하고 근거로 추리해 봐.','찾아낸 몸의 특징으로 어떻게 움직이는지 살펴보고 집으로 안내해 줘.','땅속에 숨은 동물이야. 빛을 비춰 앞발과 눈을 찾아보고 근거로 추리해 봐.','찾아낸 앞발 모양으로 어떻게 다니는지 골라 주고, 땅속 집으로 안내해 줘.'],
  5:['동물의 특징을 고르고, 부품을 수영 신발에 붙여 봐.','영상으로 동물의 특징이 하는 일을 알아봐.','이제 네 차례! 빈 도화지에 새로운 발명품을 자유롭게 그리고 이름을 붙여 봐.','누구를 돕는 발명인지, 어떻게 쓰는지 소개해 봐.'],
};
// Drag cards are also tap targets (pick → place); zones take a drop or a tap after a pick.
const dragCard=(ref,inner,data,v,cls='')=>`<button type="button" class="drag-card ${cls} ${v.picked?.ref===ref?'picked':''}" data-drag data-action="pick" data-ref="${ref}" ${data} aria-pressed="${v.picked?.ref===ref}">${inner}</button>`;
const dropZone=(action,data,inner,cls='',label='')=>`<div class="drop-zone ${cls}" role="button" tabindex="0" data-action="place" data-drop-action="${action}" ${data} aria-label="${label}">${inner}</div>`;
// Marks the card a failed check pointed at (keys come from taskMistake).
// Object particle that fits the last syllable (눈을 · 다리를).
const jong=w=>(w.charCodeAt(w.length-1)-0xac00)%28>0,eul=w=>jong(w)?'을':'를',eun=w=>jong(w)?'은':'는';
const miss=(v,key)=>v.feedback?.wrong?.includes(key)?'retry':'';
export function activityView(s,v){if(v.stage===5&&v.step>=2)return studioView(s.studio,{showcase:v.step===3});return [null,observeView,sortView,habitatView,caseView,designView][v.stage](s,{...v,round:Math.floor(v.step/2)});}

// Extra facts stay folded so they never interrupt the required observation route.
const ahaNote=o=>o.aha?`<details class="forest-extra"><summary>더 알아보기</summary><p>${o.aha}</p></details>`:'';
// 2026-12-26 (pass block): while a wrong pick is locked, this names what to look at again and holds the button that opens it.
const relookNote=(o,i)=>`<p class="relook-note look-note">${icon('search')} ‘${o.label}’ 부분을 그림에서 다시 크게 보면 고를 수 있어. ${btn(`‘${o.label}’ 크게 보기`,'inspect','secondary look-btn',`data-value="${i}"`)}</p>`;
const lookNote=(text,button='')=>`<p class="relook-note look-note" role="status">${icon('search')} ${text} ${button}</p>`;
const lockedNames=v=>v.locked.todo.map(id=>ANIMALS[id]?.name).filter(Boolean).join(' · ');
// First-try labels (A8 wording, 2026-11-21): the same two names on every screen.
const TRY_LABEL={first:'<span class="first-try">★ 한 번에</span>',helped:'<span class="first-try helped">다시 보고 찾음</span>'};
function observeOptions(o){return shuffled('observe:'+o.id,[['right',o.text],...o.wrong.map((w,i)=>['wrong-'+i,w])]);}
// First criterion (2026-12-22): one small step at a time in the comparison panel. Pick a body part, tap O or X for each of
// the two animals, then give the reason in one line. Every step is a tap; only the reason can be typed.
function firstSortView(s,v){
 const f=s.firstSort,c=FIRST_SORT[f.criterion],now=firstSortStep(s),names=ids=>ids.map(id=>ANIMALS[id].name).join(' · ')||'없음';
 const chips=`<div class="forest-compare-options first-sort-keys">${Object.entries(FIRST_SORT).map(([key,x])=>choice(x.word,'first-criterion',key,now!=='split'&&f.criterion===key,now==='split'&&f.criterion===key?'disabled':'')).join('')}</div>`;
 if(now==='criterion')return `<h2>이번엔 네가 기준을 정해 봐. 무엇을 보고 나눌까?</h2>${chips}`;
 if(now==='split')return `<h2>${c.word}만으로는 나뉘지 않아. 다른 기준을 골라 봐</h2><p class="first-sort-note" role="status">‘${c.question}’ 두 동물 모두 X 칸이야. 두 무리로 나뉘는 기준이 필요해.</p>${chips}`;
 if(now==='sort')return `<h2>${c.question}</h2>${v.locked?.kind==='compare'?lookNote(`${lockedNames(v)} 사진을 다시 보면 고를 수 있어.`):''}<div class="forest-compare-options first-sort-rows">${FIRST_SORT_ANIMALS.map(id=>`<div class="first-sort-row ${miss(v,'first:'+id)}" role="group" aria-label="${ANIMALS[id].name}"><b>${ANIMALS[id].name}</b>${[['yes','O','그렇다'],['no','X','아니다']].map(([value,mark,word])=>btn(`<span class="sort-symbol">${mark}</span>`,'first-sort',`first-sort-pick ${f.answers[id]===value?'selected':''}`,`data-id="${id}" data-value="${value}" aria-pressed="${f.answers[id]===value}" aria-label="${ANIMALS[id].name}: ${word}" ${f.answers[id]||v.locked?.kind==='compare'?'disabled':''}`)).join('')}</div>`).join('')}${btn('기준 바꾸기','first-criterion-reset','quiet first-sort-back')}</div>`;
 return `<h2><label for="first-reason">이렇게 나눈 이유를 한 줄로 써 줘</label></h2><p class="first-sort-note">내 기준 <b>${c.word}</b> · O ${names(FIRST_SORT_ANIMALS.filter(id=>f.answers[id]==='yes'))} · X ${names(FIRST_SORT_ANIMALS.filter(id=>f.answers[id]==='no'))}</p><div class="first-sort-reason"><input id="first-reason" class="${miss(v,'first:reason')}" type="text" maxlength="${FIRST_REASON_MAX}" value="${esc(f.reason)}" placeholder="이유를 한 줄로" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done">${btn('관찰 기록으로 쓰기','first-reason-fill','quiet')}${btn(`기록하기 ${icon('arrow')}`,'first-reason-done','primary')}${btn('기준 바꾸기','first-criterion-reset','quiet first-sort-back')}</div>`;
}
function observeView(s,v){
 const pair=OBSERVE_PAIRS[v.round];
 if(v.step%2===1){
   const questions=COMPARES[v.round],answers=s.compares[v.round];
   const focus=COMPARE_FOCUS[v.round],finished=compareDone(s,v.round),need=focus?1:2;
   const question=questions.find(q=>q.key===v.feedback?.answeredCompare)||(finished?null:focus?questions.find(q=>q.key===v.compareFocus):questions.find(q=>answers[q.key]!==`${q.key}-${q.answer}`));
   const done=Math.min(need,questions.filter(q=>answers[q.key]===`${q.key}-${q.answer}`).length);
   const lock=v.locked?.kind==='compare'?v.locked.todo:null;
   const photos=pair.map(id=>`<figure class="${lock?.includes(id)?'look-here':''}">${animal(id)}<figcaption>${ANIMALS[id].name}</figcaption>${lock?btn((lock.includes(id)?icon('search'):icon('check'))+' 사진 다시 보기','compare-look',lock.includes(id)?'secondary look-btn':'quiet',`data-id="${id}"`):''}</figure>`).join('');
   let content=`<h2>같은 점과 다른 점을 찾았어!</h2><ul class="forest-comparison-record">${questions.filter(q=>answers[q.key]===`${q.key}-${q.answer}`).map(q=>`<li><b>${q.key==='common'?'같은 점':'다른 점'}</b> ${q.options.find(([value])=>value===q.answer)[1]}${TRY_LABEL[s.firstTries?.[`compare:${v.round}:${q.key}`]]?' '+TRY_LABEL[s.firstTries[`compare:${v.round}:${q.key}`]]:''}</li>`).join('')}${v.round===0&&firstSortDone(s)?`<li><b>내 기준</b> ${FIRST_SORT[s.firstSort.criterion].word} · ${esc(s.firstSort.reason)}</li>`:''}</ul>`;
   const mine=!question&&v.round===0&&!firstSortDone(s);if(mine)content=firstSortView(s,v);
   if(!question&&focus&&!finished)content=`<h2>무엇을 견줘 볼까?</h2><p class="compare-focus-note">하나만 골라 비교해.</p><div class="forest-compare-options">${focus.map(([key,label])=>choice(label,'compare-focus',key)).join('')}</div>`;
   if(question){
     const correct=answers[question.key]===`${question.key}-${question.answer}`;
     const options=shuffled(`compare:${v.round}:${question.key}`,question.options);
     content=`<h2>${focus?focus.find(([k])=>k===question.key)[1].replace(' · ',' — '):question.title}</h2>${lock?lookNote(`${lockedNames(v)} 사진과 관찰 기록을 다시 보면 고를 수 있어.`):''}<div class="forest-compare-options">${options.map(([value,label])=>choice(label,'compare-answer',`${question.key}-${value}`,answers[question.key]===`${question.key}-${value}`,`data-key="${question.key}" ${correct||lock?'disabled':''}`,answers[question.key]===`${question.key}-${value}`?miss(v,'compare:'+question.key):'')).join('')}</div>${correct?`<p class="observe-done" role="status">${icon('check')} ${{first:'한 번에 찾았어!',helped:'다시 비교해서 찾았어!'}[s.firstTries?.[`compare:${v.round}:${question.key}`]]||'찾았어!'} 다음으로 이어 갈게.</p>`:''}`;
   }
   return `<div class="forest-compare"><div class="forest-compare-animals">${photos}</div><section class="forest-compare-question">${content}<p class="pair-status">${mine?'내 기준 정하기':`${done}/${need} 비교 완료`}</p></section></div>`;
 }
 const id=pair.includes(s.activeAnimal)?s.activeAnimal:pair[0],list=OBSERVATIONS[id];
 const o=list[v.focusIndex??list.findIndex(x=>x.id===OBSERVE_REQUIRED[id])];
 const required=o.id===OBSERVE_REQUIRED[id],found=s.observed.includes(o.id),next=nextObservation(s,v.round);
 const nextAction=next?btn(next===id?'핵심 특징 보기':`${ANIMALS[next].name} 관찰하기`,'inspect','secondary observe-next',`data-id="${next}" data-value="${OBSERVATIONS[next].findIndex(x=>x.id===OBSERVE_REQUIRED[next])}"`):'';// B18 (2026-11-21): a finished observation moves on with the footer's main button, like every other activity.
 const tabs=`<div class="scene-tabs">${pair.map(a=>btn((s.observed.includes(OBSERVE_REQUIRED[a])?icon('check'):'')+ANIMALS[a].name,'animal-tab',id===a?'active':'',`data-id="${a}" aria-pressed="${id===a}"`)).join('')}</div>`;
 const status=`<p class="pair-status">핵심 특징 ${pair.filter(a=>s.observed.includes(OBSERVE_REQUIRED[a])).length}/2 · 동물마다 하나씩</p>`;
 const partButtons=list.map((x,i)=>btn((s.observed.includes(x.id)?icon('check'):icon('search'))+x.label+(x.id===OBSERVE_REQUIRED[id]?' · 핵심':''),'inspect',o.id===x.id?'selected':'quiet',`data-value="${i}" aria-pressed="${o.id===x.id}" aria-controls="observation-notes"`)).join('');
 const options=`${v.relook===o.id?relookNote(o,list.indexOf(o)):''}<div class="observe-options">${observeOptions(o).map(([value,label])=>choice(label,'observe',value,false,`data-id="${o.id}" ${v.relook===o.id?'disabled':''}`,miss(v,'observe:'+value))).join('')}</div>`;
 const explanation=`<p class="forest-fact">${o.text}</p>${found?`<p class="observe-done">${icon('check')} ${{first:'★ 한 번에 찾았어! ',helped:'다시 보고 찾았어! '}[observeTry(s,o.id)]||''}기록했어</p>`:'<p class="forest-explore-label">자유 관찰</p>'}${nextAction}${ahaNote(o)}`;
 const notes=`<aside id="observation-notes" class="field-notes lens-notes"><h2>${o.label}${required?' · 핵심':''}</h2>${required&&!found?options:explanation}${status}</aside>`;
 if(v.use3d&&SCAN_3D.includes(id)){
   return `<div class="specimen-scene scan-scene">${tabs}<div class="scan3d" data-3d="scanner" data-animal="${id}"><p class="scan-loading">3D 표본을 준비하고 있어…</p>${btn('그림으로 관찰하기','scan-use-image','secondary scan-use-image')}</div><div class="observation-controls"><p class="observation-shortcut">${icon('search')} 다른 부분도 자유롭게 살펴봐</p><div class="part-buttons" role="group" aria-label="관찰할 몸의 부분">${partButtons}${btn(icon('reset')+'처음 모습','scan-reset','quiet scan-reset','aria-label="표본을 처음 모습으로 보기"')}</div></div></div>${notes}`;
 }
 const hotspots=list.map((x,i)=>`<button class="hotspot ${s.observed.includes(x.id)?'found':''}" data-action="inspect" data-value="${i}" style="left:${x.x}%;top:${x.y}%" aria-label="${x.label} 크게 보기">${icon(s.observed.includes(x.id)?'check':'search')}</button>`).join('');
 return `<div class="specimen-scene inquiry-specimen">${tabs}<div class="specimen" id="lens-surface" data-animal="${id}" style="--focus-x:${o.x};--focus-y:${o.y}">${animal(id,'specimen-photo')}<span class="lens-ring" aria-hidden="true"></span>${hotspots}</div><p class="gesture-hint">그림을 쓸어 확대하거나, 부분 버튼을 눌러 봐.</p><div class="part-buttons">${partButtons}</div></div>${notes}`;
}
function sortGrid(s,v,r,key){const picked=v.picked?.ref?.startsWith('sort-')?ANIMALS[v.picked.id]?.name:'',placed=id=>s.sorts[r][id],card=id=>dragCard('sort-'+id,animal(id)+'<b>'+ANIMALS[id].name+'</b>',`data-id="${id}"`,v,'animal-card answered '+miss(v,'sort:'+id)),left=SORT_ANIMALS.filter(id=>!placed(id));
  return `<div class="criterion-sign">${icon('layers')}<span>${r?'내가 만든 분류 기준':'우리의 분류 기준'}</span><strong>${CRITERIA[key]}</strong></div><div class="gate-board">${['yes','no'].map(value=>dropZone('sort',`data-zone="${value}"`,`<h3><span class="sort-symbol">${value==='yes'?'O':'X'}</span> <small>${SORT_ANIMALS.filter(id=>placed(id)===value).length}</small></h3><div class="gate-cards">${SORT_ANIMALS.filter(id=>placed(id)===value).map(card).join('')}</div>`,'gate gate-'+value+' '+miss(v,'zone:'+value),(value==='yes'?'O':'X')+' 분류 칸')).join('')}</div>${dropZone('sort','data-zone="pool"',`<h3>동물 카드 <small>${!left.length?'모두 넣었어! 분류가 맞으면 다음 활동으로 이어져.':picked?`<b class="pick-status">${picked} 카드를 골랐어 → 놓을 O·X 칸을 눌러 줘. 다시 누르면 취소돼.</b>`:`남은 카드 ${left.length}마리 · 카드를 누른 뒤 놓을 칸을 눌러 봐. 끌어 놓아도 돼.`}</small></h3><div class="card-pool">${left.map(id=>dragCard('sort-'+id,animal(id)+'<b>'+ANIMALS[id].name+'</b>',`data-id="${id}"`,v,'animal-card')).join('')}</div>`,'card-tray','동물 카드 더미')}`;}
// Screen 04 round 2: a body-part keyword becomes the question; opinion words are refused with the reason.
const KEYWORDS=[['legs','다리'],['web','물갈퀴'],['fin','지느러미'],['six','다리 여섯 개'],['scary','무서운 모습'],['fast','빠르기']];
// Screen 05: one table of researcher A/B/C answers; rows that differ are marked so the cause is visible.
function verifyTable(key){const bad=disagreements(key);return '<table class="verify-table"><caption>'+CRITERIA[key]+'</caption><thead><tr><th>동물</th><th>연구원 A</th><th>연구원 B</th><th>연구원 C</th></tr></thead><tbody>'+SORT_ANIMALS.map(id=>'<tr class="'+(bad.includes(id)?'differ':'')+'"><th>'+animal(id)+ANIMALS[id].name+'</th>'+researcherAnswers(key,id).map(a=>'<td class="'+a+'">'+(a==='yes'?'O':'X')+'</td>').join('')+'</tr>').join('')+'</tbody></table><p class="verify-summary '+(bad.length?'bad':'good')+'">'+(bad.length?icon('close')+' '+SORT_ANIMALS.length+'마리 중 '+bad.length+'마리에서 결과가 달라.'+(key==='fast'?' 얼마나 빨라야 ‘빠르다’인지 정한 눈금이 없어.':''):icon('check')+' 세 연구원의 결과가 모두 같아!')+'</p>';}
function verifyLab(s,v){const x=s.inquiry.verify[0],shown=x.checked||(x.ran?'fast':'');
  return '<div class="verify-lab"><section class="verify-results">'+(shown?verifyTable(shown):'<div class="verify-empty">'+icon('layers')+'<p>모리가 가져온 기준 <b>‘'+CRITERIA.fast+'’</b>로<br>연구원 세 명이 동물을 나눴어.</p></div>')+(activityUnlocked(s,'sort-criteria')?conceptButton('sort-criteria','정리 영상 보기'):'')+'</section><section class="verify-steps"><div class="verify-step '+(x.ran?'done':'')+'"><h3><span>1</span>기준 검증하기</h3>'+btn(x.ran?'검증 완료 ✓':'검증 실행','verify-run',x.ran?'quiet':'primary')+'</div>'
   +(x.ran?'<div class="verify-step '+(x.cause==='opinion'?'done ':'')+miss(v,'verify:cause')+'"><h3><span>2</span>왜 결과가 달라졌을까?</h3><div class="choices">'+shuffled('verify-cause',CAUSES).map(([value,label])=>choice(label,'verify-cause',value,x.cause===value)).join('')+'</div></div>':'')
   +(x.cause==='opinion'?'<div class="verify-step '+miss(v,'verify:fix')+'"><h3><span>3</span>기준 고치기</h3><div class="criteria-chips">'+shuffled('verify-fix',[...OBSERVABLE.slice(0,3),'cute','scary',...OBSERVABLE.slice(3)]).map(k=>choice(CRITERIA[k],'verify-fix',k,x.fix===k)).join('')+'</div>'+'</div>':'')+'</section></div>';}
function sortView(s,v){const r=v.round,own=s.criteria[1];
  if(v.step===0)return `<div class="sorting-workspace">${sortGrid(s,v,0,'wings')}</div>`;
  if(v.step===1)return verifyLab(s,v);
  // Round 2: the learner sets the criterion; opinions are refused with the reason.
  if(v.step===2)return `<div class="sorting-workspace"><div class="own-criteria"><h2>① 무엇으로 나눌까? 낱말을 골라 봐</h2><div class="criteria-chips">${KEYWORDS.map(([k,word])=>choice(word,'criterion',k,own===k)).join('')}</div><p class="made-question">② 만든 질문 <b>${own?CRITERIA[own]:'낱말을 고르면 질문이 만들어져'}</b></p></div>${OWN_CRITERIA.includes(own)?sortGrid(s,v,1,own):own?`<div class="criteria-result">‘${CRITERIA[own]}’는 사람마다 답이 달라. 몸에서 확인할 수 있는 다른 기준을 골라 봐.</div>`:''}</div>`;
  if(r&&!OWN_CRITERIA.includes(own))return '<div class="criteria-lab"><div class="criteria-result">앞 활동에서 내 분류 기준을 먼저 골라 줘.</div></div>';
  const check=s.inquiry.reclass[r],before='wings',after=own,clear=s.inquiry.verify[1].checked===own,current=check.revealed?after:before,moved=SORT_ANIMALS.filter(id=>ANIMALS[id][before]!==ANIMALS[id][after]);
  const controls='<div class="criteria-controls"><h2>내 기준도 검증해 볼까?</h2><p>‘'+CRITERIA[own]+'’</p>'+btn(clear?'세 연구원 결과 모두 같음 ✓':'내 기준 검증','verify-own',clear?'quiet':'primary')+'</div>';
  const question='날개 기준에서 내 기준으로 바꾸면, 다른 칸으로 옮겨 가는 동물이 있을까?',answers=[['yes','있을 거야'],['no','없을 거야']];
  const result=check.revealed?`옮겨 간 동물: ${moved.map(id=>ANIMALS[id].name).join(', ')||'없어'}. 같은 동물도 기준에 따라 다르게 묶여.`:'예상한 뒤 분류 바꾸기를 눌러 확인해 봐.';
  return '<div class="criteria-lab">'+controls+(clear?'<div class="reclass-head"><b>'+CRITERIA[before]+' → '+CRITERIA[after]+'</b><p>'+question+'</p><div class="inline-options">'+answers.map(([value,label])=>choice(label,'sort-predict',value,check.prediction===value)).join('')+'</div>'+btn(check.revealed?'처음 분류 보기':'분류 바꾸기',check.revealed?'sort-before':'sort-reveal','primary',!check.prediction?off('먼저 어떻게 될지 예상을 골라 줘.'):'')+'</div><div class="live-groups" aria-live="polite">'+[true,false].map(yes=>'<section><h3>'+CRITERIA[current]+' · '+(yes?'예':'아니요')+'</h3><div>'+SORT_ANIMALS.filter(id=>ANIMALS[id][current]===yes).map(id=>'<article class="group-animal '+(check.revealed&&moved.includes(id)?'moved':'')+'" data-id="'+id+'">'+animal(id)+'<b>'+ANIMALS[id].name+'</b>'+(check.revealed&&moved.includes(id)?'<small>옮겨 왔어</small>':'')+'</article>').join('')+'</div></section>').join('')+'</div><p class="criteria-result">'+result+'</p>':'<div class="criteria-result">내 기준을 먼저 검증하면, 날개 기준과 비교할 수 있어.</div>')+'</div>';
}
function habitatView(s,v){const r=v.step;
 if(v.step===4)return relayView(s,v);
 if(v.step>=2)return v.use3d?linkRunView(s,linkAnimal(v.step),v):linkView(s,linkAnimal(v.step),v);
 const list=DISCOVERIES.slice(r*3,r*3+3),d=list.find(x=>x.habitat===v.activeHabitat)||list[0],h=HABITATS[d.habitat],found=s.discovered.includes(d.id);
 const extra=DOME_ZONES[v.activeHabitat]||null;
 // 2D keeps the two optional places (camel, penguin) as tabs too, so their videos are reachable without WebGL.
 const tabs='<div class="scene-tabs">'+[...Object.entries(HABITATS),...Object.entries(DOME_ZONES)].map(([id,x])=>btn(x.name,'habitat',id===(extra?v.activeHabitat:d.habitat)?'active':'','data-id="'+id+'"')).join('')+'</div>';
 const motionId=extra?extra.animal:d.animal,motionFound=extra?v.looked?.includes(v.activeHabitat)||s.inquiry.motion[motionId]!==undefined:found;
 const remaining=list.filter(x=>s.inquiry.motion[x.animal]===undefined),recorded=s.inquiry.motion[motionId]!==undefined;
 const next=remaining.find(x=>x.animal!==motionId)||remaining[0];
 const checklist='<div class="motion-checklist"><b>이번 활동 · '+(3-remaining.length)+'/3마리 기록</b><div>'+list.map(x=>btn((s.inquiry.motion[x.animal]!==undefined?'✓ ':'○ ')+ANIMALS[x.animal].name,'habitat',x.animal===motionId?'selected':'quiet','data-id="'+x.habitat+'"')).join('')+'</div></div>';
 const nextAction=extra&&next?btn('활동으로 돌아가기','habitat','quiet motion-next','data-id="'+next.habitat+'"'):'';
 const discoveryButton='';
 const notes=empty=>'<aside class="field-notes habitat-notes">'+checklist+discoveryButton+'<div class="notes-title">'+(extra?'추가 관찰 사진 · 완료에 꼭 필요하지 않아':'전시관에 보낼 동물 사진')+'</div>'+(motionFound?motionView(motionId,{...v,motionPrediction:s.inquiry.motionPredictions[motionId],motionEvidence:s.inquiry.motionEvidence[motionId],motionPhoto:s.inquiry.motionPhotos?.[motionId],motionNext:next?ANIMALS[next.animal].name:'',motionAllDone:!remaining.length,motionExtra:!!extra},s.inquiry.motion[motionId]):'<div class="empty-experiment"><b>'+icon('back')+' '+withParticle(extra?extra.animalName:ANIMALS[motionId].name)+' 눌러 봐.</b><p>'+empty+'</p><p>예상 고르기 · 영상 보기 · 사진 한 장 찍기</p></div>')+nextAction+'</aside>';

 // Screen 06 in 3D: swipe round the dome and tap the animal; tilting the tablet is an optional extra.
 // Extra dome animals have optional motion records; the required three-animal task stays unchanged.
 if(v.use3d){const look=DOME_ZONES[v.activeHabitat],zones=[...Object.entries(HABITATS),...Object.entries(DOME_ZONES)];
  const caption=look?'<b>'+look.name+'</b><p>'+(v.looked?.includes(v.activeHabitat)?domeCaption(s,look):'돔을 돌려 '+look.name+'에 사는 동물을 찾아 눌러 봐. 기록하지 않아도 돼.')+'</p>':'<b>'+h.name+'</b><p>'+(found?discoveryCaption(s,d):'돔을 돌려 '+h.name+'에 사는 동물을 찾아 눌러 봐.')+'</p>';
  return '<div class="habitat-scene dome-scene"><div class="scene-tabs">'+zones.map(([id,x])=>btn(x.name,'habitat',id===(look?v.activeHabitat:d.habitat)?'active':'','data-id="'+id+'"')).join('')+'</div><div class="scan3d dome3d" data-3d="dome" data-habitat="'+(look?v.activeHabitat:d.habitat)+'"><p class="scan-loading">생태 돔을 준비하고 있어…</p>'+btn('그림으로 관찰하기','scan-use-image','secondary scan-use-image')+'</div><div class="habitat-caption"><div>'+caption+'</div>'+(v.tiltable?btn(icon('compass')+(v.tilt?'기울여 보기 끄기':'기울여 보기'),'dome-tilt',v.tilt?'selected':'quiet','aria-pressed="'+!!v.tilt+'"'):'')+'</div></div>'+notes('돔에서 동물을 찾아 눌러 줘.');}
 if(extra){const seen=v.looked?.includes(v.activeHabitat);return '<div class="habitat-scene">'+tabs+'<div class="habitat-diorama extra-zone"><button class="discover-animal extra-look '+(seen?'found':'')+'" data-action="dome-look" data-id="'+v.activeHabitat+'" aria-label="'+extra.animalName+' 살펴보기"><img src="'+motionVideoURL(extra.animal,'webp')+'" alt=""><span>'+icon(seen?'check':'search')+'</span></button></div><div class="habitat-caption"><b>'+extra.name+'</b><p>'+(seen?domeCaption(s,extra):withParticle(extra.animalName)+' 눌러 사는 모습을 살펴봐. 기록하지 않아도 돼.')+'</p></div></div>'+notes(withParticle(extra.animalName)+' 눌러 줘.');}
 return '<div class="habitat-scene">'+tabs+'<div class="habitat-diorama '+d.habitat+'">'+sprite('biomes',h.sheet[0],h.sheet[1],'biome-photo',h.name)+'<button class="discover-animal '+(found?'found':'')+'" data-action="discover" data-id="'+d.id+'" aria-label="'+ANIMALS[d.animal].name+' 발견">'+animal(d.animal)+'<span>'+icon(found?'check':'search')+'</span></button></div><div class="habitat-caption"><b>'+h.name+'</b><p>'+(found?discoveryCaption(s,d):'동물을 눌러 움직임을 살펴봐.')+'</p></div></div>'+notes('그림에서 동물을 찾아 눌러 줘.');
}
// Item 3 (2026-12-25): hold one body part; only it moves the animal along its own path. The 3D path and the picture
// screen use the same rule (link-course.js); crossing fills 사는 곳 · 몸 · 움직이는 방법.
const relayPic=name=>new URL(`../assets/relay/${name}.webp`,import.meta.url).href;
// 2026-12-25: the frog path and the workshop swim test run on an open pond channel (the relay backdrop has no water in view).
const pondChannel=new URL('../assets/adventure/pond-channel.webp',import.meta.url).href;
function linkHead(s,id,v){const held=s.links[id].body,name=ANIMALS[id].name;
  const lock=v.locked?.kind==='link',parts=shuffled('link-part:'+id,partOptions(id)).map(o=>choice(bodyPartCard(id,o.value,o.label),'link-part',o.value,held===o.value,lock?'disabled':'',held===o.value&&partPower(id,o.value)<1?miss(v,'link:body'):'')).join('');
  return `<div class="link-run-head">${animal(id)}<div><span class="overline">${COURSE[id].place}</span><h2>${name}의 생활 길</h2>${lock?'':`<p>${withParticle(name,'이/가')} 움직일 때 쓰는 몸 부분을 골라 들어.</p>`}</div></div><div class="link-parts" role="group" aria-label="${name}이 쓸 몸 부분">${parts}</div>${lock?lookNote(`${withParticle(name,'이/가')} 움직이는 영상을 다시 보면 몸 부분을 바꿀 수 있어.`,btn(icon('play')+' 영상 다시 보기','link-look','secondary look-btn')):''}`;}
function linkView(s,id,v){const done=s.activities.includes(`3-${v.step}`)||linkDone(id,s.links[id]),held=s.links[id].body,t=v.linkTry?.id===id&&v.linkTry.part===held?v.linkTry:null,phase=done?(t?.crossed?'at-end go':'at-end'):t?'stuck':'';
  const pic=`<div class="link-course-pic ${id}"><img class="link-course-bg" src="${id==='frog'?pondChannel:relayPic('backdrop-coast')}" alt="${COURSE[id].place}"><span class="link-course-animal ${phase}" data-animal="${id}">${motionStrip(id,esc(ANIMALS[id].name))}</span></div>`;
  const note=done?`<p class="connection-sentence done">${icon('check')} ${LINKS[id].sentence}</p>`:t&&!t.crossed?`<p class="link-course-note" role="status">${esc(stuckReason(id,held))}</p>`:'';
  return `<div class="link-activity link-course">${linkHead(s,id,v)}${pic}<div class="link-course-actions">${btn(COURSE[id].verb+' '+icon('arrow'),'link-try','primary',!held||done?'disabled':'')}</div>${note}</div>`;}
function linkRunView(s,id,v){const done=s.activities.includes(`3-${v.step}`)||linkDone(id,s.links[id]),held=s.links[id].body,name=ANIMALS[id].name;
  const pad=`<div class="run-pad" role="group" aria-label="방향 버튼">${[['up','▲','위쪽으로'],['left','◀','왼쪽으로'],['right','▶','오른쪽으로'],['down','▼','아래쪽으로']].map(([d,g,t])=>`<button type="button" class="run-dir run-dir-${d}" data-run-dir="${d}" aria-label="${t} 움직이기"><span aria-hidden="true">${g}</span></button>`).join('')}</div>`;
  const help=done?`${icon('check')} ${LINKS[id].sentence}`:v.locked?.kind==='link'?esc(stuckReason(id,held)):held?`${icon('arrow')} 방향 버튼으로 ${withParticle(name,'을/를')} 길 끝까지 움직여 봐.`:`${icon('arrow')} 먼저 몸 부분 하나를 골라 들어.`;
  return `<div class="link-run">${linkHead(s,id,v)}<div class="link-run-stage" data-3d="linkrun" data-animal="${id}"><p class="scan-loading">${withParticle(name,'이/가')} 지나갈 길을 준비하고 있어…</p></div>${pad}<p class="link-run-help">${help}</p></div>`;}
function caseView(s,v){return flashlightCaseView(s,v);}
export function productView(d,drawing=false){const assets={dome:'helmet',wide:'flipper',layer:'coat'},id=Object.hasOwn(assets,d.structure)?assets[d.structure]:(d.problem==='warm'?'coat':d.problem==='protect'?'helmet':'flipper');return `<svg class="product-art ${drawing?'drawing-enabled':''} ${d.structure?'assembled':'draft'}" viewBox="0 0 320 260" role="img" aria-label="내가 선택한 구조의 발명 모형"><image href="${d.problem==='swim'&&d.structure==='wide'&&d.spot==='toe'?swimArtwork('shoe'):assetURL(id)}" x="25" y="0" width="270" height="250" preserveAspectRatio="xMidYMid meet"/><g id="sketch-lines" fill="none" stroke="#a64d29" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${d.strokes.map(line=>`<polyline points="${line.map(p=>p.join(',')).join(' ')}"/>`).join('')}</g>${drawing?'<rect id="drawing-surface" width="320" height="260" fill="transparent"/>':''}</svg>`;}
// Product and part artwork share the same coordinate space as drawing and drop targets.
const BASES={
 swim:workshopSprite('swim',42,30,242,190),
 protect:workshopSprite('protect',72,42,224,166)+'<path d="M100 155q15 90 62 65q23-15 27-50" fill="none" stroke="#9b8462" stroke-width="4"/>',
 warm:workshopSprite('warm',25,27,270,218),
};
export const PART_NAMES={dome:'단단한 덮개',wide:'넓고 납작한 면',layer:'여러 겹'};
function partShape(kind,x=0,y=0,scale=1){return `<g transform="translate(${x} ${y}) scale(${scale})">${workshopSprite(kind,-38,-36,78,72)}</g>`;}
const partCard=(kind,v,cls='')=>dragCard('part-'+kind,'<svg viewBox="-40 -36 90 72" aria-hidden="true">'+partShape(kind)+'</svg><span>'+(cls?PART_NAMES[kind]:STRUCTURES.find(x=>x[0]===kind)[1])+'</span>',`data-value="${kind}"`,v,'part-card '+cls);
// The base product with three drop spots; a placed part is drawn at its spot and its chip can be dragged off again.
// live=false: a still picture for the test check and the research card.
export function assemblyView(d,v={},live=true){const p=PRODUCTS[d.problem];if(!p)return productView(d,live&&v.sketching);const placed=d.structure&&p.spots.find(x=>x[0]===d.spot),drawing=live&&v.sketching;
 const finShoe=d.problem==='swim'&&d.structure==='wide'&&d.spot==='toe';
 const body=finShoe?`<image class="assembled-swim-shoe" href="${swimArtwork('shoe')}" x="16" y="28" width="290" height="218" preserveAspectRatio="xMidYMid meet"/>`:BASES[d.problem]+(placed?partShape(d.structure,placed[3][0],placed[3][1],1.1):'');
 const svg=`<svg class="assembly-art ${drawing?'drawing-enabled':''}" viewBox="0 0 320 260" role="img" aria-label="${p.base}${placed?' '+placed[1]+'에 '+PART_NAMES[d.structure]+' 붙임':''}">${p.spots.map(([,,,[ax,ay],[cx,cy]])=>`<path d="M${ax} ${ay}L${cx*3.2} ${cy*2.6}" stroke="#7b8a5e" stroke-width="2" stroke-dasharray="3 5"/><circle cx="${ax}" cy="${ay}" r="5" fill="#fffbe8" stroke="#7b8a5e" stroke-width="2"/>`).join('')}${body}<g id="sketch-lines" fill="none" stroke="#a64d29" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${d.strokes.map(line=>`<polyline points="${line.map(q=>q.join(',')).join(' ')}"/>`).join('')}</g>${live?'<rect id="drawing-surface" width="320" height="260" fill="transparent"/>':''}</svg>`;
 return `<div class="assembly ${drawing?'sketching':''}">${svg}${p.spots.map(([id,label,,[ax,ay],[cx,cy]])=>{const here=placed&&d.spot===id,style=`style="left:${cx}%;top:${cy}%" data-anchor-x="${ax}" data-anchor-y="${ay}"`;
   if(!live)return `<span class="part-spot ${here?'filled':''} ${here&&v.report&&!v.report.spot?'bad':''}" ${style}><small>${label}</small>${here?'<b>'+PART_NAMES[d.structure]+'</b>':''}</span>`;
   return dropZone('design-part',`data-key="${id}" ${style}`,`<small>${label}</small>${here?partCard(d.structure,v,'placed'):''}`,'part-spot '+(here?'filled':''),label+' 자리');}).join('')}</div>`;}
// Tap placement says what is held and where it can go; dragging stays available.
const partTip=(d,v)=>{const held=v.picked?.ref?.startsWith('part-')?PART_NAMES[v.picked.value]:'';
 if(held)return '<b class="pick-status">'+held+' 부품을 골랐어 → 붙일 자리 이름을 눌러 줘. 부품을 한 번 더 누르면 취소돼.</b>';
 return d.structure&&d.spot?'붙였어! 옮기려면 부품을 누른 뒤 다른 자리를, 떼려면 부품 상자를 눌러. 끌어 놓아도 돼.':'부품을 누른 뒤 붙일 자리 이름을 눌러 봐. 끌어 놓아도 돼. 그림 위에 놓으면 가까운 자리에 붙어.';};
// The three things step 0 needs, so a blocked ‘다음으로’ is never a mystery.
const designChecklist=(d,v)=>'<ol class="design-checklist" aria-label="설계 준비">'+[['특징 선택',!!d.feature,'design:feature'],['부품 배치',!!(d.structure&&d.spot),'design:part']].map(([label,ok,key],i)=>'<li class="'+(ok?'done ':'')+miss(v,key)+'">'+(ok?icon('check'):'<b>'+(i+1)+'</b>')+label+'<span class="sr-only">'+(ok?' 완료':' 아직')+'</span></li>').join('')+'</ol>';
// A working fin and a matching observation are separate checks. Keep the chosen
// part on the bench when it does not work, without showing a successful swim.
const swimmer=new URL('../assets/videos/motion/swimmer-web.mp4',import.meta.url).href;
const swimPoster=new URL('../assets/videos/motion/swimmer.webp',import.meta.url).href;
function swimTestView(d,t,archived){
  const needsFeature=t.crossed&&!testDesign(d).feature;
  const passed=t.crossed&&!needsFeature;
  const motion=t.crossed
    ?`<div class="swim-lane">
       <img src="${swimPoster}" alt="" aria-hidden="true">
       <video class="swim-film" src="${swimmer}" poster="${swimPoster}" muted playsinline controls preload="metadata"
          aria-label="양발에 오리발을 신은 사람이 다리를 번갈아 차며 앞으로 헤엄치는 모습"></video>
     </div>`
    :`<div class="swim-model">${assemblyView(d,{},false)}</div>`;
  const compare=t.prev!=null&&t.prev!==t.share;
  const mark=(label,share)=>`<span><small>${label}</small><i style="--distance:${share*100}%"></i></span>`;
  const progress=compare||!t.crossed?`<div class="swim-distance" aria-label="모형이 나아간 거리">${compare?mark('전',t.prev):''}${mark(compare?'후':'이번',t.share)}</div>`:'';
  const result=passed?icon('check')+' 끝까지 힘차게 나아갔어!':needsFeature?'신발은 잘 작동해. 어떤 동물의 특징을 빌렸는지 다시 살펴볼까?':'조금 가다 멈췄어. '+esc(t.why);
  const next=passed?btn('원리 영상 보기 '+icon('arrow'),'swim-continue','primary'):btn(needsFeature?'특징 다시 고르기':'돌아가서 부품 바꾸기','swim-retry','primary');
  return `<div class="design-bench pond-bench"><section class="swim-test" aria-labelledby="swim-title">
    <h3 id="swim-title">연못 물길 시험</h3>
    ${archived?'<span class="sr-only">보관된 작품 · 복습 초안</span>':''}
    ${motion}
    <div class="swim-summary">${progress}<p class="swim-result" role="status">${result}</p></div>
    <div class="swim-actions">${next}</div>
  </section></div>`;
}
function designView(s,v){const r=v.round,d=s.designs[r],p=PROBLEMS[d.problem],previous=r?(s.records.designs[0]||s.designs[0]).problem:s.records.designs[1]?.problem,left=STRUCTURES.map(x=>x[0]).filter(k=>k!==d.structure);
 if(v.step===0&&v.swimTest?.open)return swimTestView(d,v.swimTest,!!s.designArchive?.[r]?.[d.problem]);
 if(v.step%2===0)return '<div class="design-bench"><h2 id="design-title">'+esc(d.name||p?.product||'새 발명')+'</h2><div class="bench-status">'+designChecklist(d,v)+'<span class="work-status">'+(s.designArchive?.[r]?.[d.problem]?'보관된 작품 · 복습 초안':'초안 · 완성하면 보관돼')+'</span></div>'+(assemblyView(d,v)+'<div class="sketch-actions">'+btn(v.sketching?'그리기 끄기':'아이디어 그리기','sketch-toggle',v.sketching?'selected':'quiet')+btn('선 지우기','sketch-undo','quiet')+'</div>')+'</div><div class="design-options"><section class="'+miss(v,'design:problem')+'"><h2>① 해결할 문제</h2><div class="problem-options">'+Object.entries(PROBLEMS).filter(([id])=>r?id!==previous:id==='swim').map(([id,p])=>choice(p.name,'design-problem',id,d.problem===id)).join('')+'</div><div class="design-name '+miss(v,'design:name')+'"><label for="invention-name">발명품 이름 <span class="name-input-badge">직접 입력</span></label><input id="invention-name" maxlength="24" value="'+esc(d.name)+'" placeholder="예: '+esc(({swim:'물살 쌩쌩 오리발',protect:'튼튼 거북 안전모',warm:'포근포근 털 외투'})[d.problem]||'나만의 발명품')+'" aria-describedby="invention-name-help" autocomplete="off"><p id="invention-name-help" class="name-input-help">'+(d.name.trim()?'이름은 자유롭게 바꿀 수 있어. 이 칸을 눌러 고쳐 봐.':'회색 글씨는 예시야. 원하는 이름을 직접 써 줘.')+'</p></div></section><section class="'+miss(v,'design:feature')+' '+miss(v,'design:source')+'"><h2>② 빌릴 동물의 특징</h2>'+sourceView(d)+'<div class="design-choices">'+FEATURES.map(([value,label])=>choice(label,'design-choice',value,d.feature===value,'data-key="feature"')).join('')+'</div></section><section class="'+miss(v,'design:part')+'"><h2>③ 부품을 '+(PRODUCTS[d.problem]?.base||'제품')+'에 붙여 봐</h2>'+dropZone('design-part','data-key="pool"','<div class="card-pool part-pool">'+left.map(k=>partCard(k,v)).join('')+'</div>','card-tray part-tray','부품 상자')+'<p class="part-tip" role="status">'+partTip(d,v)+'</p></section></div>';
 return '';
}
