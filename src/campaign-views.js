import {shuffled} from './choice-order.js';
import {broadcastAudioControl} from './broadcast-audio.js';
import {COMMISSIONS,SORT_KEYS,RETEST,commission,campaignDraft,campaignDone,campaignOpen,missionRows,designProblem,restoredPlaces,requestCount,requestParts,requestCards,requestDraft,explorationAnswers,pairedOptions,cardReady,cardDone,cardProgress,firstOpenCard} from './campaign.js';
import {STAGES,ANIMALS,OBSERVATIONS,CRITERIA,HABITATS,DISCOVERIES,reportDesigns,PROBLEMS,isStageOpen,rowFirstTries,FIRST_SORT,FIRST_SORT_ANIMALS,firstSortDone} from './expedition.js';
import {animal,art,mori,icon,btn,choice,workshopArrow,esc,villageURL,withParticle} from './presentation.js';
import {experimentDiagram} from './inquiry-views.js';
import {motionStrip} from './animal-motion.js';
import {bodyPartCard} from './link-course.js';
import {studioDetails} from './studio.js';
import {studioArtwork} from './studio-views.js';
import {conceptButton} from './concept-video.js';
import {motionVideoURL} from './motion-video.js';
import {normalizeMotionPhoto,MOTIONS} from './inquiry.js';

export const npcPortrait=(c,cls='')=>`<img class="commission-npc ${cls}" data-npc="${c.portrait}" src="${new URL('../assets/residents/'+c.portrait+'-v2.webp',import.meta.url).href}" alt="${c.npc}" decoding="async" draggable="false">`;
const choiceButton=(r,o,d)=>btn('<i class="choice-mark" aria-hidden="true">'+(d.answers[r.key]===o[0]?icon('check'):'')+'</i>'+(ANIMALS[o[0]]&&!r.animal?animal(o[0]):'')+'<span>'+esc(o[1])+'</span>','commission-choice',`choice commission-choice ${d.answers[r.key]===o[0]?'selected':''}`,`data-key="${r.key}" data-value="${o[0]}" aria-pressed="${d.answers[r.key]===o[0]}"`);
// The learner's own sorting rule lives in request 2-1; saves from the older four-step garden kept it in sorts[1].
export function ownSortSummary(s){const d=s.campaign?.records?.['2-1'],split=(ids,pick)=>({yes:ids.filter(id=>pick(id)==='yes'),no:ids.filter(id=>pick(id)==='no')});
 if(d&&SORT_KEYS[d.answers.criterion])return {label:SORT_KEYS[d.answers.criterion],...split(missionRows(s,2,1,d).map(r=>r.key),id=>d.answers[id])};
 if(CRITERIA[s.criteria?.[1]]&&Object.keys(s.sorts?.[1]||{}).length)return {label:CRITERIA[s.criteria[1]],...split(Object.keys(s.sorts[1]),id=>s.sorts[1][id])};
 return null;}
export function commissionTabs(s,stage,index){return `<nav class="commission-tabs" aria-label="이 장소의 탐험 순서">${btn(`탐험 · 별 ${STAGES[stage-1].tasks.length}개`,'replay-stage','quiet',`data-id="${stage}"`)}${btn('주민의 부탁'+(campaignDone(s,stage,0)&&campaignDone(s,stage,1)?' ✓':''),'commission-part',index<2?'selected':'quiet',`data-value="0" aria-current="${index<2?'step':'false'}"`)}${btn((stage===2?'선택 도전':'마지막 도전')+(campaignDone(s,stage,2)?' ✓':''),'commission-open',index===2?'selected':'quiet',`data-id="${stage}" data-value="2" ${!campaignOpen(s,stage,2)?'disabled':''} aria-current="${index===2?'step':'false'}"`)}</nav>`;}
export function commissionLetter(s,id){if(id===5&&s.studioRecord)return studioLetter(s);const c=COMMISSIONS[id-1],paragraphs=id===5?[
 '방금 완성한 '+(PROBLEMS[designProblem(s,1)]?.product||'발명품')+' 잘 봤어. 공방 손님에게 맞게 다듬어 줄래? 동물에게서 빌린 구조를 바꿔 보고, 서로 다른 모양을 시험해 더 알맞은 것을 골라 줘.',
 '먼저 만들었던 '+(PROBLEMS[designProblem(s,0)]?.product||'발명품')+'도 부탁해. 시험 결과를 비교해서 손님에게 알맞은 모양과 그 까닭을 알려 주면 좋겠어.',
 ]:c.letter;return `<article class="resident-letter">
  <div class="letter-sender">${npcPortrait(c)}<div><small>보낸 사람</small><b>${c.npc}</b></div></div>
  <h3>${c.title}</h3>
  <p class="letter-now"><b>지금 할 일</b> ${c.missions.map(m=>'‘'+m.title+'’').join(' → ')} 순서로 해결하고 답장을 보내 줘.</p>
  <p class="letter-reward">${icon('star')}${id===1?'전시 설명판을 만들고 '+c.badge+' 배지를 받을 수 있어.':withParticle(STAGES[id-1].reward,'과/와')+' '+c.badge+' 배지를 받을 수 있어.'}</p>
  <details class="letter-body letter-more"><summary>편지 전체 읽기</summary><p class="letter-greeting">하루, 모리, 그리고 탐험대에게.</p>
  ${paragraphs.map(text=>`<p>${esc(text)}</p>`).join('')}
  </details>
  <p class="letter-signature">답장을 기다릴게.<br><b>${c.npc} 보냄</b></p>
  <div class="dialog-actions">${btn('잠깐 뒤에','close-dialog','quiet')}${btn('부탁 도와주기 '+icon('arrow'),'commission-accept','primary',`data-id="${id}"`)}</div>
 </article>`;}
export function commissionPreview(s,id){const c=COMMISSIONS[id-1],n=[0,1].filter(i=>campaignDone(s,id,i)).length;return `<section class="commission-preview">${npcPortrait(c)}<div><small>${c.npc}의 ${id===1?'선택 의뢰':'부탁'}</small><h3>${id===5&&s.studioRecord?'네 상상을 전시해 줄래?':c.title}</h3><p>${id===1?'핵심 관찰·비교 16개로 숲 복구 · 전시 의뢰는 선택':'탐험하고 · 부탁을 해결하고 · 전시관 열기'}</p><span>${n===2?'답장 보냄':id===1?'선택 활동':'부탁 해결 중'} · ${c.exhibit}</span></div></section>`;}
function studioIntroduction(record){return `<div class="studio-introduction"><h2>${esc(record.title)}</h2><dl>${studioDetails(record).map(([label,text])=>`<dt>${label}</dt><dd>${esc(text)}</dd>`).join('')}</dl></div>`;}
function studioLetter(s){const c=COMMISSIONS[4];return `<article class="resident-letter">
 <div class="letter-sender">${npcPortrait(c)}<div><small>보낸 사람</small><b>${c.npc}</b></div></div>
 <h3>네 상상을 전시해 줄래?</h3>
 <p class="letter-now"><b>지금 할 일</b> 내 그림과 소개를 살펴보고 ‘내 작품 전시하기’를 눌러 줘.</p>
 <details class="letter-body letter-more"><summary>편지 전체 읽기</summary><p class="letter-greeting">하루, 모리, 그리고 탐험대에게.</p>
 <p>네가 직접 그린 ${withParticle('‘'+esc(s.studioRecord.title)+'’')} 봤어. 공방에 찾아오는 친구들도 네 아이디어를 만나면 좋겠어!</p>
 <p>네 그림과 소개를 전시관에 걸고 싶어. 어떤 생각을 담았는지 다시 살펴보고, 준비가 되면 나에게 답장을 보내 줄래?</p>
 <p>아직 만들어 보지 못한 상상도 괜찮아. 네 생각이 담긴 그림이면 충분해.</p></details><p class="letter-signature">새로운 발명가의 작품을 기다리며,<br><b>${c.npc} 보냄</b></p>
 <div class="dialog-actions">${btn('잠깐 뒤에','close-dialog','quiet')}${btn('내 작품 살펴보기 '+workshopArrow(),'commission-accept','primary','data-id="5"')}</div></article>`;}
function studioExhibitionView(s,v){const c=COMMISSIONS[4],done=[0,1].every(i=>campaignDone(s,5,i)),record=s.studioRecord;return `<main id="main" tabindex="-1" class="commission-page unified-request stage-5 studio-exhibition-page">
 <div class="commission-layout"><aside class="client-card">${npcPortrait(c)}<div><small>${c.npc}의 부탁</small><h1>네 상상을 전시해 줄래?</h1></div><p>네 그림과 소개로 공방 전시를 완성해 줘.</p>${btn('편지 다시 읽기','commission-letter','quiet','data-id="5"')}${commissionTabs(s,5,0)}</aside>
 <section class="commission-work"><div class="request-parts single-part"><section class="request-part" data-request-part="0"><header class="request-part-heading"><h2>내 작품 전시 준비</h2><span>${done?'전시 중':'그림과 소개를 함께 보내요'}</span></header><p class="request-part-intro">동물에게 얻은 아이디어가 너만의 발명이 되었어. 친구에게 보여 주고 싶은 부분을 떠올리며 살펴봐.</p><div class="studio-exhibition"><div class="studio-exhibition-preview">${studioArtwork(record)}</div>${studioIntroduction(record)}</div>${btn(icon('download')+' 작품 카드 저장','studio-download','secondary')}</section></div>
 <div class="commission-feedback ${v.feedback?.good?'good':''} ${v.feedback?'has-feedback':''}" role="status"><button type="button" class="buddy-toggle" aria-label="모리에게 할 일 물어보기">${mori(7)}</button><p>${esc(v.feedback?.text||(done?'네 작품이 전시관에 걸렸어. 그림과 소개를 언제든 다시 볼 수 있어.':'준비됐다면 아래 버튼을 눌러 도윤에게 네 작품을 보내 줘.'))}</p></div>
 <footer class="commission-footer">${btn('지도 보기','map','quiet')}${done?btn('복구된 공방 보기 '+workshopArrow(),'commission-next','primary'):btn('내 작품 전시하기 '+workshopArrow(),'commission-submit','primary')}</footer></section></div></main>`;}
function rowView(r,d,index,v={},label=r.label){const current=v.focusRow===r.key;return `<fieldset class="record-row ${d.answers[r.key]?'filled':''} ${v.feedback?.wrong?.includes('row:'+r.key)?'retry':''} ${current?'is-current':''}" data-row="${r.key}" ${v.subjectId?'aria-describedby="'+v.subjectId+'"':''}><legend>${v.workshopRow===r.key?workshopArrow('down'):''}<span>${index+1}</span> ${label}${v.subjectId?'<small class="broadcast-row-state">'+(current?'여기서 골라 봐':d.answers[r.key]?'선택했어':'이어서 골라 줘')+'</small>':''}</legend><div class="record-options">${shuffled('row:'+r.key,r.options).map(o=>choiceButton(r,o,d)).join('')}</div></fieldset>`;}
function repairView(s,stage,index,d){const rows=missionRows(s,stage,index,d),groups=new Map();for(const r of rows){const a=r.animal||'common';if(!groups.has(a))groups.set(a,[]);groups.get(a).push(r);}return `<div class="repair-wall">${[...groups].map(([a,list])=>`<article class="repair-board">${a!=='common'?`<div class="board-specimen">${animal(a)}<b>${ANIMALS[a].name}</b></div>`:'<div class="board-specimen comparison-symbol">'+icon('search')+'<b>비교 안내판</b></div>'}<div>${list.map(r=>rowView(r,d,rows.indexOf(r))).join('')}</div></article>`).join('')}</div>`;}
function sortCard(r,d,v){return `<button class="arrival-card ${v.picked?.id===r.key?'picked':''}" data-action="pick" data-id="${r.key}" data-ref="arrival-${r.key}" data-drag="true" aria-pressed="${v.picked?.id===r.key}">${animal(r.animal)}<b>${r.label}</b></button>`;}
// The picked card's whole feature sentence, readable at every size; the card itself shows picture and name only.
function sortNote(rows,d,v){const r=rows.find(x=>x.key===v.picked?.id&&ANIMALS[x.animal]);
 if(r)return `<p class="interaction-note sort-detail is-picked" role="status"><b class="pick-status">${r.label}</b> ${ANIMALS[r.animal].fact}<span class="sort-next">→ 놓을 O·X 칸을 눌러 줘. 카드를 한 번 더 누르면 취소돼.</span></p>`;
 return `<p class="interaction-note sort-detail" role="status">${rows.every(x=>d.answers[x.key])?'모두 놓았어. 카드를 누르면 특징을 다시 보고 옮길 수 있어.':'동물 카드를 누르면 특징이 여기 보여. 그다음 놓을 O·X 칸을 눌러 봐. 끌어 놓아도 돼.'}</p>`;}
function sortView(s,stage,index,d,v){const m=commission(stage,index),rows=missionRows(s,stage,index,d);return `<div class="arrival-sort${rows.some(r=>r.key===v.picked?.id)?' has-pick':''}">${m.kind==='own-sort'?`<fieldset class="criterion-chooser"><legend>내가 정하는 분류 기준</legend><div>${Object.entries(SORT_KEYS).map(([value,label])=>btn(label,'commission-choice',d.answers.criterion===value?'selected':'quiet',`data-key="criterion" data-value="${value}" aria-pressed="${d.answers.criterion===value}"`)).join('')}</div></fieldset>`:`<h2 class="sort-question">${m.criterion}</h2>`}${sortNote(rows,d,v)}<div class="arrival-pool" aria-label="아직 분류하지 않은 동물">${rows.filter(r=>!d.answers[r.key]).map(r=>sortCard(r,d,v)).join('')||'<span>네 동물을 모두 놓았어.</span>'}</div><div class="arrival-bins">${yesNoBins(rows,d,v)}</div></div>`;}
function yesNoBins(rows,d,v){return [['yes','O'],['no','X']].map(([value,label])=>`<section class="arrival-bin ${v.feedback?.wrong?.includes('zone:'+value)?'retry':''}" data-action="place" data-drop-action="commission-sort" data-zone="${value}"><h3><button class="bin-place" data-action="place" data-drop-action="commission-sort" data-zone="${value}" aria-label="${label} 칸에 선택한 동물 놓기"><span class="sort-symbol">${label}</span> <small>여기에 놓기</small></button></h3><div>${rows.filter(r=>d.answers[r.key]===value).map(r=>sortCard(r,d,v)).join('')||'<span>이곳에 놓기</span>'}</div></section>`).join('');}
function broadcastView(s,stage,index,d){const rows=missionRows(s,stage,index,d);return `<div class="broadcast-desk"><div class="broadcast-label">${icon('sound')} 생태 탐방 방송국 <span>사는 곳 → 몸 → 생활</span></div>${[...new Set(rows.map(r=>r.animal||'extra'))].map(id=>`<article class="broadcast-strip">${id!=='extra'?`<div class="broadcast-animal">${animal(id)}<b>${ANIMALS[id].name}</b></div>`:''}<div class="broadcast-chain">${rows.filter(r=>(r.animal||'extra')===id).map(r=>rowView(r,d,rows.indexOf(r))).join('')}</div></article>`).join('')}<p class="interaction-note">완성된 방송 원고는 전시관에 남아. 친구에게 이어서 읽어 줘.</p></div>`;}
function returnView(s,stage,index,d){const rows=missionRows(s,stage,index,d);return `<div class="lost-records">${rows.map((r,i)=>`<article class="lost-paper"><small>${i%2?'근거 확인':'이름표가 떨어진 기록'}</small>${rowView(r,d,i)}${i%2===0&&index!==2?`<div class="record-candidates">${r.options.filter(o=>ANIMALS[o[0]]).map(o=>`<span class="${d.answers[r.key]===o[0]?'selected':''}">${animal(o[0])}<b>${o[1]}</b></span>`).join('')}</div>`:''}</article>`).join('')}</div>`;}
function retestDiagram(problem,level){return experimentDiagram(problem,level,false);}
function retestView(s,index,d){const p=designProblem(s,index),r=RETEST[p],tried=i=>d.trials.find(t=>t.problem===p&&t.level===i+1);if(!r)return '<p>먼저 탐색에서 두 발명품을 완성해 줘.</p>';return `<div class="request-lab"><blockquote><b>${esc(withParticle(PROBLEMS[p]?.product||r.name))} 쓸 손님의 부탁</b><p>${r.request}</p></blockquote><div class="request-lab-grid"><section class="retest-controls"><h2>${esc((s.records.designs[index]||s.designs[index]).name||r.name)}</h2><div class="retest-model">${retestDiagram(p,d.level)}</div><fieldset><legend>바꿀 모양</legend><div class="inline-options">${r.levels.map((label,i)=>btn(label,'commission-level',d.level===i+1?'selected':'quiet',`data-value="${i+1}" aria-pressed="${d.level===i+1}"`)).join('')}</div></fieldset><fieldset><legend>${r.metrics[0]}: 가장 작은 모양과 비교하면?</legend><div class="inline-options">${[['more','더 커질 것 같아'],['same','같을 것 같아'],['less','더 작아질 것 같아']].map(([value,label])=>btn(label,'commission-predict',d.prediction===value?'selected':'quiet',`data-value="${value}" aria-pressed="${d.prediction===value}"`)).join('')}</div></fieldset>${btn('이 모양 시험하기 '+icon('arrow'),'commission-trial','primary')}</section><section class="retest-results"><h3>같은 조건에서 모양만 바꿨어</h3><p>${r.note}</p><table class="retest-table"><caption>설명 모형의 상대 비교 · 1칸 적음 / 2칸 중간 / 3칸 많음</caption><thead><tr><th scope="col">손님에게 보낼 모양</th>${r.levels.map((label,i)=>`<th scope="col">${choiceButton({key:'choice'},[String(i+1),label],d)}</th>`).join('')}</tr></thead><tbody><tr><th scope="row">내 예상</th>${r.levels.map((_,i)=>`<td>${tried(i)?({more:'더 큼',same:'같음',less:'더 작음'})[tried(i).prediction]:'<small>시험 전</small>'}</td>`).join('')}</tr>${r.metrics.map((m,k)=>`<tr><th scope="row">${m}</th>${r.levels.map((_,i)=>{const n=r.values[i][k];return `<td>${tried(i)?`<span class="result-bars" aria-label="3칸 중 ${n}칸">${[1,2,3].map(j=>`<i class="${j<=n?'filled':''}"></i>`).join('')}</span>`:'<span class="untested" aria-label="아직 시험 전">?</span>'}</td>`;}).join('')}</tr>`).join('')}</tbody></table>${rowView({key:'reason',label:'이렇게 고른 이유',options:[['big','무조건 가장 큰 것이 좋아서'],['fit',r.reason],['looks','색깔이 마음에 들어서']]},d,0)}</section></div></div>`;}
// Every notebook is a set of pages with index tabs; adventure-app turns them in place (no re-render, no scrolling inside a page).
function noteBook(pages,cls){return `<div class="${cls} note-book"><nav class="note-tabs" aria-label="관찰 노트 장 넘기기">${pages.length>1?pages.map((p,i)=>btn(p.tab,'note-page',i?'':'on',`data-value="${i}" aria-pressed="${!i}"`)).join(''):''}</nav>${pages.map((p,i)=>`<article class="note-page${i?'':' on'}"${i?' hidden':''}>${p.html}</article>`).join('')}</div>`;}
const noteLines=lines=>'<ul class="note-lines">'+lines.map(t=>'<li>'+t+'</li>').join('')+'</ul>';
function evidenceView(s,stage,index){
 if(stage===1||stage===2){const ids=stage===1?(index===0?['frog','crab']:['duck','rabbit']):['hen','bat','bee','snail'];
  return noteBook(ids.map(id=>{const lines=stage===1?(OBSERVATIONS[id]||[]).filter(o=>s.observed.includes(o.id)).map(o=>o.text):[ANIMALS[id].fact];return {tab:ANIMALS[id].name,html:`${animal(id)}<b>${ANIMALS[id].name}</b>${noteLines((lines.length?lines:['탐색에서 몸의 특징을 먼저 기록해 줘.']).map(esc))}`};}),'evidence-photos');}
 if(stage===3||stage===4){const items=DISCOVERIES.filter(d=>s.discovered.includes(d.id)).map(d=>`<b>${HABITATS[d.habitat].name}</b> ${d.text}${s.inquiry.motion[d.animal]===1?' · 움직임 기록 있음':''}`);
  // ponytail: two findings per page fits the 4:3 sheet at the large hand font; a longer finding text would need one per page.
  const pages=[];for(let i=0;i<items.length;i+=2)pages.push({tab:(pages.length+1)+'쪽',html:noteLines(items.slice(i,i+2))});
  return noteBook(pages.length?pages:[{tab:'1쪽',html:noteLines(['탐색에서 동물을 발견하면 이곳에 기록이 남아.'])}],'evidence-list');}
 return noteBook([{tab:'1쪽',html:noteLines(['물갈퀴 → 물을 미는 넓은 면','등딱지 → 몸을 감싸는 덮개','촘촘한 털 → 공기를 머금는 겹'])}],'evidence-list');
}
export function requestMission(s,stage,index){
 const m=commission(stage,index);if(stage!==5||index===2)return m;
 const p=designProblem(s,index),product=PROBLEMS[p]?.product||'발명품',source={swim:'오리의 물갈퀴',protect:'거북의 등딱지',warm:'북극곰의 털'}[p]||'동물의 특징';
 return {...m,title:product+' 다시 시험하기',intro:(index===1?'방금 완성한 ':'먼저 만들었던 ')+product+'이야. '+source+'에서 빌린 구조를 손님의 부탁에 맞게 바꿔 봐.'};
}
function requestWork(s,stage,index,v){const m=commission(stage,index),d=campaignDraft(s,stage,index);
 if(m.kind==='sort'||m.kind==='own-sort')return sortView(s,stage,index,d,v);
 if(m.kind==='broadcast')return broadcastView(s,stage,index,d);
 if(m.kind==='return')return returnView(s,stage,index,d);
 if(m.kind==='retest')return retestView(s,index,d);
 return repairView(s,stage,index,d);
}
const short=label=>label.split(' · ').pop();
const RESULT_TITLES={repair:'전시 설명판',broadcast:'방송 원고',return:'안내 카드'};
// Read the learner's selected options, including incomplete or incorrect drafts.
// A broadcast must never fill an unanswered line with the expected answer.
export function broadcastScript(rows,d){
 const picked=r=>r?.options.find(o=>o[0]===d.answers[r.key])?.[1]||'';
 const blocks=[{cue:'오프닝',text:'탐방대 여러분, 안녕하세요! 레인저 하늘이에요.'}];
 const groups=new Map();for(const r of rows){const id=r.animal||r.key;if(!groups.has(id))groups.set(id,[]);groups.get(id).push(r);}
 for(const [id,list]of groups){
  if(!list.some(r=>r.key.endsWith('-place'))){const r=list[0],choice=picked(r);blocks.push({cue:'현장 중계',text:withParticle(r.label)+' 보세요. '+(choice?choice+'요.':'〔설명을 골라 주세요〕')});continue;}
  const name=ANIMALS[id].name,place=picked(list.find(r=>r.key.endsWith('-place'))),body=picked(list.find(r=>r.key.endsWith('-body'))),life=picked(list.find(r=>r.key.endsWith('-life')));
  const scene='오늘은 '+(place||'〔사는 곳〕')+'에서 '+withParticle(name)+' 만났어요.';
  const action='자, '+withParticle(body||'〔몸의 부분〕')+' 보세요. '+withParticle(name,'은/는')+' '+(life?life+'요.':'〔움직임〕');
  blocks.push({cue:name+' 현장',text:scene+' '+action});
 }
 blocks.push({cue:'클로징',text:'몸의 특징과 움직임을 함께 관찰해 보세요. 다음 탐방에서 또 만나요!'});
 return blocks;
}
const broadcastCopy=(rows,d)=>'<div class="broadcast-copy">'+broadcastScript(rows,d).map(b=>'<p><span class="broadcast-cue">'+esc(b.cue)+'</span> '+esc(b.text)+'</p>').join('')+'</div>';
function broadcastResult(c,d,done,withAudio=true,stamp=''){return `<aside class="card-result ${done?'complete':''} kind-broadcast" aria-live="polite"><header class="broadcast-heading"><div><small>${icon('sound')} 레인저 하늘의 생태 탐방</small><h3>${c.animal?esc(ANIMALS[c.animal].name)+' 현장 방송 원고':'특별 탐방 방송 원고'}</h3></div>${c.animal?animal(c.animal,'broadcast-thumbnail'):''}</header>${withAudio?broadcastAudioControl(c.rows,d,broadcastScript(c.rows,d)):''}${broadcastCopy(c.rows,d)}<p class="card-stamp">${done?icon('check')+' 선택한 설명을 기록했어'+stamp:'내가 고른 내용으로 원고를 채워 봐'}</p></aside>`;}
// What visitors will see, filled only with the learner's own picks (blank until chosen, never the answer).
// stamp: ' · ★ m/n' first picks on this card (A8 wording), empty when nothing is known yet.
const tryStamp=(s,stage,c)=>{const t=rowFirstTries(s,stage,c);return t.known?` · ★ ${t.first}/${t.total}`:'';};
function cardResult(c,d,challenge,stamp=''){const done=c.rows.every(r=>d.answers[r.key]);if(c.kind==='broadcast')return broadcastResult(c,d,done,true,stamp);return `<aside class="card-result ${done?'complete':''} kind-${c.kind}" aria-live="polite"><h3>${icon(c.kind==='broadcast'?'sound':'book')} ${challenge&&c.kind==='repair'?'고친 문장':RESULT_TITLES[c.kind]}</h3>${c.animal&&ANIMALS[c.animal]?`<div class="card-result-animal">${animal(c.animal)}<b>${ANIMALS[c.animal].name}</b></div>`:''}<ol>${c.rows.map(r=>{const o=r.options.find(o=>o[0]===d.answers[r.key]);return `<li class="${o?'filled':''}"><small>${esc(short(r.label))}</small>${o?(ANIMALS[o[0]]&&!r.animal?animal(o[0]):'')+'<b>'+esc(o[1])+'</b>':'<b class="blank">빈칸</b>'}</li>`;}).join('')}</ol><p class="card-stamp">${done?icon('check')+' 선택한 설명을 기록했어'+stamp:'고를 때마다 여기에 채워져'}</p></aside>`;}
function cardName(s,stage,cards,c){const same=cards.filter(x=>x.part===c.part);if(same.length===1)return requestMission(s,stage,c.part).title;if(c.animal&&ANIMALS[c.animal])return ANIMALS[c.animal].name;if(c.kind==='return')return '기록 '+(cards.filter(x=>x.kind==='return').indexOf(c)+1);return '같은 점';}
// Item 6 (2026-12-25): the learner becomes the animal and crosses one stretch of the broadcast path. The path picked is
// the 사는 곳 answer, the body part picked gives 움직이는 방법 through the existing pairing, so one run answers the three
// rows; scoring stays the rows' own. Scenes are the habitat and dome pictures, not the relay's paths.
const castPic=name=>new URL(`../assets/relay/${name}.webp`,import.meta.url).href;
function castAnimal(id,where){
 const shadow=id==='rabbit'&&where==='forest'?'<span class="paw-shadow"></span>':'';
 const ripple=id==='duck'&&where==='pond'?'<span class="paddle-wake"></span>':'';
 return shadow+motionStrip(id,esc(ANIMALS[id].name))+ripple;
}
const CAST_SCENES={forest:()=>`<img src="${castPic('backdrop-forest')}" alt="숲과 들">`,pond:()=>`<img src="${new URL('../assets/adventure/pond-channel.webp',import.meta.url).href}" alt="연못과 물가" style="object-position:center 40%">`,sea:()=>`<img src="${new URL('../assets/adventure/sea-under.webp',import.meta.url).href}" alt="바닷물 속">`,flowers:()=>`<img src="${castPic('backdrop-pond')}" alt="꽃이 핀 풀밭">`,ice:()=>`<img src="${motionVideoURL('penguin','webp')}" alt="얼음과 차가운 바다">`,dry:()=>`<img src="${motionVideoURL('camel','webp')}" alt="건조한 모래땅">`};
function broadcastCast(c,d,v,known,linked,retry,finished){
 const [place,body]=c.rows,name=ANIMALS[c.animal].name,mine=v.cast?.animal===c.animal?v.cast:{};
 // An older save may already hold a picked place or part; show it so the learner only fills what is missing.
 const where=linked?known[place.key]:mine.place||d.answers[place.key]||'',part=mine.part||d.answers[body.key]||'',ran=Boolean(mine.ran),scene=CAST_SCENES[where];
 const placeRetry=retry===place,partRetry=retry&&retry!==place;
 // A finished card keeps only the crossed path, so the broadcast buttons below stay in view.
 if(finished)return `<div class="cast-run">${scene?`<div class="cast-scene">${scene()}<span class="cast-animal at-end ${mine.ran&&mine.ok?'go':''}" data-animal="${c.animal}">${castAnimal(c.animal,where)}</span><button type="button" class="cast-replay" aria-label="${esc(name)} 움직임 다시 보기" hidden>${icon("play")} 다시 보기</button></div>`:''}</div>`;
 const found=linked?`<b>발견한 곳</b> · ${esc(place.options.find(o=>o[0]===where)?.[1]||'')}`:'';
 // A found place rides on the path picture as a tag, so a hint under the part row still leaves the run button in view.
 return `<div class="cast-run">${where&&scene?`<div class="cast-scene">${scene()}${found?`<span class="cast-where">${found}</span>`:''}<span class="cast-animal ${ran?(mine.ok?'go':'stuck'):''}" data-animal="${c.animal}">${castAnimal(c.animal,where)}</span></div>`:''}
  ${linked?(where&&scene?'':`<p class="pace-evidence">${found}</p>`):`<fieldset class="cast-row ${placeRetry?'retry':''}" data-row="${place.key}"><legend><span>1</span> 어느 길로 갈까?</legend><div class="record-options cast-places">${shuffled('cast-place:'+c.animal,place.options).map(([value,label])=>btn(`${CAST_SCENES[value]?.()||''}<span>${esc(label)}</span>`,'cast-place',`choice cast-place-card ${where===value?'selected':''}`,`data-value="${value}" aria-pressed="${where===value}"`)).join('')}</div></fieldset>`}
  <fieldset class="cast-row ${partRetry?'retry':''}" data-row="${partRetry?retry.key:body.key}"><legend><span>${linked?1:2}</span> 어느 몸 부분으로 갈까?</legend><div class="record-options">${shuffled('cast-part:'+c.animal,body.options).map(([value,label])=>choice(bodyPartCard(c.animal,value,esc(label)),'cast-part',value,part===value,'','part-card')).join('')}</div></fieldset>
  <div class="cast-actions">${btn(withParticle(name,'이/가')+' 되어 지나가기 '+icon('arrow'),'cast-go','primary',where&&part?'':'disabled')}</div></div>`;
}
function broadcastCard(s,c,d,v){
 const name=ANIMALS[c.animal].name,photo=normalizeMotionPhoto(s.inquiry.motionPhotos?.[c.animal]);
 const chosen=c.rows.filter(r=>d.answers[r.key]).length,ready=chosen===c.rows.length;
 const retry=c.rows.find(r=>v.feedback?.wrong?.includes('row:'+r.key));
 const known=explorationAnswers(s,3,c.part),place=c.rows[0],linked=Object.hasOwn(known,place.key);
 const body=c.rows[1],life=c.rows[2],pairs=pairedOptions(body,life);
 const pairButtons=shuffled('pair:'+body.key,pairs).map(([part,move])=>btn('<span>'+esc(part[1])+' → '+esc(move[1])+'</span>','broadcast-pair','choice commission-choice '+(d.answers[body.key]===part[0]&&d.answers[life.key]===move[0]?'selected':''),`data-key="${body.key}" data-value="${part[0]}" aria-pressed="${d.answers[body.key]===part[0]&&d.answers[life.key]===move[0]}"`)).join('');
 const readOnly=campaignDone(s,3,c.part);
 const choicesReady=d.answers[body.key]===body.answer&&d.answers[life.key]===life.answer;
 const current=retry||c.rows.find(r=>!d.answers[r.key]),index=c.rows.indexOf(current);
 const questions=['사는 곳','몸의 부분','움직임'];
 const guide=current?[withParticle(name,'은/는')+' 어디에 살까?',withParticle(name,'은/는')+' 어떤 몸 부분을 쓸까?',withParticle(name,'은/는')+' 어떻게 움직일까?'][index]:name+' 소개를 모두 채웠어!';
 const visual=photo?'<img class="broadcast-focus-photo" src="'+photo.dataURL+'" width="'+photo.width+'" height="'+photo.height+'" alt="내가 찍은 '+name+' 관찰 사진">':animal(c.animal);
 return `<div class="card-body broadcast-workspace" data-broadcast-animal="${c.animal}">
  <aside class="broadcast-subject"><div class="broadcast-subject-heading"><span>지금 소개할 동물</span><h3 id="broadcast-subject-name">${name}</h3></div><div class="broadcast-subject-visual">${visual}</div><p>${photo?'내가 찍은 사진을 자세히 살펴봐.':'동물의 모습을 자세히 살펴봐.'}</p><div class="broadcast-subject-progress" aria-label="${name} 설명 ${chosen}/${c.rows.length}개 선택">${c.rows.map((r,i)=>'<span class="'+(d.answers[r.key]?'picked':'')+'">'+(d.answers[r.key]?icon('check'):i+1)+' '+questions[i]+'</span>').join('')}</div></aside>
  <section class="broadcast-selection" aria-labelledby="broadcast-selection-title"><header class="broadcast-selection-heading"><div><small>길과 몸 부분을 고르면 소개가 채워져</small><h3 id="broadcast-selection-title">${ready&&choicesReady?icon('check')+guide:withParticle(name,'이/가')+' 되어 방송 길을 지나가 봐'}</h3></div><b>${linked?(choicesReady?'✓':''):chosen+'/'+c.rows.length}</b></header><div class="card-questions">${readOnly?'':broadcastCast(c,d,v,known,linked,retry,ready&&choicesReady)}</div>
  <p class="broadcast-next-step" role="status">${ready&&choicesReady&&!readOnly?'원고 완성! ‘방송 들어보기’로 들어 봐. 다 들으면 다음으로 이어져.'+btn('들었어, 다음으로 '+icon('arrow'),'broadcast-next','quiet broadcast-next'):ready?'설명이 맞으면 다음 동물로 이어져.':'길과 몸 부분을 고르고 지나가 봐.'}</p>
  ${(!linked||choicesReady)?broadcastAudioControl(c.rows,d,broadcastScript(c.rows,d)):''}<details class="broadcast-script-preview"><summary>${icon('sound')} 내가 만든 방송 원고 보기</summary>${broadcastResult(c,d,ready,false)}</details></section></div>`;
}
function specialBroadcastEvidence(){
 return '<div class="broadcast-video-evidence"><b>영상을 보고 단서를 찾아 봐</b><div>'+[['camel','낙타'],['penguin','펭귄']].map(([id,name])=>btn(icon('play')+' '+name+' 움직임 보기','broadcast-video','secondary',`data-id="${id}"`)).join('')+'</div></div>';
}
function cardWork(s,stage,c,d,v,challenge){
 if(c.kind==='own-sort'||c.kind==='sort')return sortView(s,stage,c.part,d,v);
 if(c.kind==='retest')return retestView(s,c.part,d);
 if(c.kind==='broadcast'&&c.animal)return broadcastCard(s,c,d,v);
 const reused=explorationAnswers(s,stage,c.part);
 if(stage===4&&c.part===1&&c.kind==='return'){
  const [who,proof]=c.rows;
  if(who&&proof)return `<div class="card-body"><fieldset class="record-row ${v.feedback?.wrong?.length?'retry':''}" data-row="${proof.key}"><legend>${esc(who.label)} · ${esc(proof.label)}</legend><div class="record-options">${shuffled('pair:'+who.key,pairedOptions(who,proof)).map(([[id,name],[value,label]])=>{
   const on=d.answers[who.key]===id&&d.answers[proof.key]===value;
   return btn(animal(id)+'<span><b>'+esc(name)+'</b> · '+esc(label)+'</span>','record-pair','choice commission-choice '+(on?'selected':''),`data-key="${who.key}" data-value="${id}" aria-pressed="${on}" ${campaignDone(s,stage,c.part)?'disabled':''}`);
  }).join('')}</div></fieldset>${cardResult(c,d,challenge,tryStamp(s,stage,c))}</div>`;
 }
 return `<div class="card-body"><div class="card-questions">${stage===3&&challenge?specialBroadcastEvidence():''}${c.rows.map((r,i)=>Object.hasOwn(reused,r.key)||campaignDone(s,stage,c.part)?'<p class="pace-evidence"><b>'+esc(r.label)+'</b> · '+esc(r.options.find(o=>o[0]===d.answers[r.key])?.[1]||'')+'</p>':rowView(r,d,i,v,c.animal?short(r.label):r.label)).join('')}</div>${cardResult(c,d,challenge,tryStamp(s,stage,c))}</div>`;
}
function deckNav(s,stage,cards,k,v,progress,ready){
 const chip=(x,n)=>{const dx=requestDraft(s,stage,x.part),got=x.kind==='retest'?'':` <small>${x.rows.filter(r=>dx.answers[r.key]).length}/${x.rows.length}</small>`,ok=cardReady(s,stage,x),miss=v.feedback?.wrong?.some(w=>x.rows.some(r=>'row:'+r.key===w));
  return `<li>${btn(`${ok?icon('check'):'<i>'+(n+1)+'</i>'}<span>${esc(cardName(s,stage,cards,x))}</span>${got}`,'request-card',`deck-chip ${n===k?'current':''} ${ok?'done':''} ${miss?'retry':''}`,`data-value="${n}" aria-current="${n===k?'step':'false'}"`)}</li>`;};
 return `<nav class="deck-nav" aria-label="부탁 카드 ${cards.length}장"><span class="deck-count"><b>${progress.answered}/${progress.total}</b> 골랐어</span><ol class="deck-chips">${cards.map(chip).join('')}</ol></nav>`;
}
export function commissionView(s,v){
 if(v.stage===5&&s.studioRecord&&Number(v.commissionIndex||0)!==2)return studioExhibitionView(s,v);
 const stage=v.stage,index=v.commissionIndex||0,c=COMMISSIONS[stage-1],challenge=index===2,parts=requestParts(stage,index),done=parts.every(i=>campaignDone(s,stage,i));
 const cards=requestCards(s,stage,parts),k=Math.max(0,Math.min(cards.length-1,Number.isInteger(v.requestCard)?v.requestCard:firstOpenCard(s,stage,parts))),card=cards[k],m=requestMission(s,stage,card.part),d=requestDraft(s,stage,card.part),progress=cardProgress(s,stage,cards);
 const workshopRow=stage===5&&challenge&&!done?card.rows.find(r=>d.answers[r.key]&&d.answers[r.key]!==r.answer)||card.rows.find(r=>!d.answers[r.key]):null;
 const partView={...v,workshopRow:workshopRow?.key,picked:Number(v.picked?.commissionIndex)===card.part?v.picked:null};
 const work=cardWork(s,stage,card,d,partView,challenge).replaceAll('data-action=','data-commission-index="'+card.part+'" data-action=');
 const panel='<section class="request-part request-card" data-request-part="'+card.part+'" aria-label="'+esc(m.title)+'"><header class="request-part-heading"><h2>'+m.title+'</h2>'+(parts.length>1?'<span class="part-tag">부탁 '+(parts.indexOf(card.part)+1)+'/'+parts.length+'</span>':'')+(campaignDone(s,stage,card.part)?'<span>전시 기록 있음</span>':'')+'</header><p class="request-part-intro">'+m.intro+'</p><details class="commission-evidence"><summary data-action="commission-evidence" data-commission-index="'+card.part+'">'+icon('search')+'<span class="evidence-title">'+(stage===1?'내 관찰 기록':c.tool)+'</span><span class="evidence-verb"> 펼치기</span></summary>'+evidenceView(s,stage,card.part)+'</details>'+work+'</section>';
 const all=progress.answered===progress.total,allReady=cards.every(x=>cardReady(s,stage,x));
 // One finish button: it waits (muted) until every card is right, then glows; a tap before that points at the blank card.
 const finishLabel=challenge?'도전 완료하기':'부탁 완료하기',nextChallenge=done&&!challenge&&stage!==2&&campaignOpen(s,stage,2)&&!campaignDone(s,stage,2);
 const finish=done?btn((challenge?'전시관 보기 ':nextChallenge?'마지막 도전하기 ':'복구된 장소 보기 ')+(stage===5?workshopArrow():icon('arrow')),'commission-next','primary'):btn(icon('check')+finishLabel,'commission-submit','primary commission-finish '+(allReady?'is-ready action-cue':'is-waiting'));
 return '<main id="main" tabindex="-1" class="commission-page unified-request stage-'+stage+(card.kind==='broadcast'&&card.animal?' broadcast-request-page':'')+'"><div class="commission-layout"><aside class="client-card">'+npcPortrait(c)+'<div><small>'+c.npc+'의 '+(challenge?(stage===2?'선택 도전':'마지막 도전'):'부탁')+'</small><h1>'+(challenge?c.challenge.title:c.title)+'</h1></div><p>'+c.exhibit+'에 필요한 기록을 완성해 줘.</p>'+(!challenge?btn('편지 다시 읽기','commission-letter','quiet','data-id="'+stage+'"'):'')+commissionTabs(s,stage,index)+'</aside><section class="commission-work request-deck">'+deckNav(s,stage,cards,k,v,progress,cardDone(s,stage,card))+'<div class="request-parts single-part">'+panel+'</div><div class="commission-feedback '+(v.feedback?.good?'good':'')+(v.feedback?' has-feedback':'')+'" role="status"><button type="button" class="buddy-toggle" aria-label="모리에게 할 일 물어보기">'+mori(v.feedback?.good?7:2)+'</button><p>'+esc(v.feedback?.text||(done?'보낸 답장은 전시관에 보관돼 있어.':allReady?'카드를 모두 채웠어! ‘'+finishLabel+'’를 눌러 마무리해.':all?'선택한 설명을 확인하고 있어.':challenge?'관찰한 근거로 도전해 봐.':'설명을 맞게 고르면 다음 카드로 이어져.'))+'</p></div><footer class="commission-footer">'+btn('지도 보기','map','quiet')+(done&&challenge&&stage===3?conceptButton('habitat-life','정리 영상 보기'):'')+finish+'</footer></section></div></main>';
}
export function commissionThanks(s,id){const c=COMMISSIONS[id-1],thanks=id===5&&s.studioRecord?'네 상상으로 공방에 새로운 작품이 생겼어! 친구들이 네 그림과 소개를 보며 또 다른 발명을 떠올릴 거야.':c.thanks;return `<section class="commission-thanks">${npcPortrait(c)}<div><small>${c.npc}의 답장</small><p>${thanks}</p><b>${c.badge} 배지 · ${c.exhibit}</b></div></section><div class="commission-reward-links">${btn('내 전시물 보기','gallery','secondary')}</div>`;}

// Only saved work belongs on display. Room names are announced by assistive technology.
const ROOMS=[
 ['leaf','동물 관찰'],['layers','동물 분류'],['sound','생태 방송'],['search','단서 찾기'],['tool','내 발명품'],
];
const HABITAT_LABELS={frog:'논, 연못, 냇가',crab:'갯벌, 바닷가 바위틈',duck:'연못, 호수, 강',rabbit:'풀밭, 숲 가장자리'};
const specimen=id=>`<figure>${animal(id)}<figcaption>${ANIMALS[id].name}</figcaption></figure>`;
function sortedSpecimens(ids,answers){
 return '<div class="museum-sort-groups">'+[['yes','O','기준에 맞는 동물'],['no','X','기준과 다른 동물']].map(([key,symbol,label])=>
  `<div class="museum-sort-group"><span class="museum-sort-symbol">${symbol}</span><div class="museum-specimens" aria-label="${label}">${ids.filter(id=>answers[id]===key).map(specimen).join('')}</div></div>`
 ).join('')+'</div>';
}
function displayCase(visual,body,extra=''){
 return `<section class="museum-display ${extra}"><div class="museum-case">${visual}</div><div class="gallery-notes">${body}</div></section>`;
}
const chosen=(row,draft)=>esc(row.options.find(o=>o[0]===draft.answers[row.key])?.[1]||'');
function observationCase(rows,draft){
 const animals=rows.filter(row=>row.animal&&!row.key.includes('proof'));
 const pair=animals.map(row=>{
  const id=row.animal,name=ANIMALS[id].name;
  return `<figure>${animal(id)}<figcaption>${name}</figcaption>
   <small><b class="sr-only">사는 곳</b>${HABITAT_LABELS[id]}</small>
   <p>${chosen(row,draft)}</p></figure>`;
 }).join('');
 const shared=rows.filter(row=>!row.animal&&!row.key.includes('proof')).map(row=>`<p>${chosen(row,draft)}</p>`).join('');
 return displayCase(`<div class="museum-specimens">${pair}</div>`,shared,'gallery-observations');
}
function clueCase(rows,draft){
 const cards=rows.filter(row=>Object.hasOwn(ANIMALS,draft.answers[row.key])).map(row=>{
  const id=draft.answers[row.key],clues=row.label.split(' + ').map(esc);
  return `<figure>${animal(id)}<figcaption>${ANIMALS[id].name}</figcaption><p>${clues.join('<br>')}</p></figure>`;
 });
 return displayCase(`<div class="museum-specimens">${cards.join('')}</div>`,'','gallery-clues');
}
function galleryPhotoCollection(s){
 const photos=Object.entries(s.inquiry.motionPhotos||{}).filter(([id])=>Object.hasOwn(MOTIONS,id)).map(([id,p])=>[id,normalizeMotionPhoto(p)]).filter(([,p])=>p);
 if(!photos.length)return '';
 return '<details class="museum-motion-collection"><summary>'+icon('camera')+' 관찰 사진 '+photos.length+'장</summary><div class="museum-photo-grid" aria-label="내가 직접 고른 순간들">'+photos.map(([id,p])=>{
  const name=ANIMALS[id]?.name||({camel:'낙타',penguin:'펭귄'}[id]);
  return `<figure>${btn(`<img src="${p.dataURL}" width="${p.width}" height="${p.height}" alt="${name} 관찰 사진">`,'motion-photo','museum-photo-open',`data-id="${id}" aria-label="${name} 사진 크게 보기"`)}<figcaption>${name}<span class="sr-only">내가 고른 ${p.time.toFixed(1)}초</span></figcaption></figure>`;
 }).join('')+'</div></details>';
}
function galleryBroadcast(s,done){
 const records=[...done,...(campaignDone(s,3,2)?[2]:[])].map(index=>{
  const draft=s.campaign.records[`3-${index}`];
  return {draft,rows:missionRows(s,3,index,draft),index};
 });
 const rows=records.flatMap(r=>r.rows),draft={answers:Object.assign({},...records.map(r=>r.draft.answers))};
 return `<section class="museum-broadcast-station">
  <div class="museum-broadcast-scenes">${records.map(({rows,draft,index})=>{
   const animals=[...new Set(rows.map(r=>r.animal||r.key))];
   const cast=animals.map(id=>{
    const line=rows.filter(r=>(r.animal||r.key)===id).map(r=>chosen(r,draft)).join(' → ');
    const image=id==='camel'?`<img class="animal" src="${motionVideoURL(id,'webp')}" alt="낙타">`:animal(id);
    return `<li>${image}<div><b>${ANIMALS[id]?.name||'낙타'}</b> ${line}</div></li>`;
   }).join('');
   return `<section class="museum-broadcast-scene" data-broadcast-chapter="${index}"><ul class="museum-cast-summary">${cast}</ul><details class="museum-more"><summary>원고 보기</summary>${broadcastCopy(rows,draft)}</details></section>`;
  }).join('')}</div>
  ${broadcastAudioControl(rows,draft,broadcastScript(rows,draft))}
 </section>`;
}
const clueList=groups=>'<dl class="museum-clues">'+groups.map(([term,lines])=>'<div><dt>'+term+'</dt>'+lines.map(line=>'<dd>'+line+'</dd>').join('')+'</div>').join('')+'</dl>';
function firstSortCard(s){
 if(!firstSortDone(s))return '';
 const f=s.firstSort,c=FIRST_SORT[f.criterion];
 return displayCase(sortedSpecimens(FIRST_SORT_ANIMALS,f.answers),
  `<p class="museum-criterion">${c.question}</p>${clueList([['단서',FIRST_SORT_ANIMALS.map(id=>'<b>'+ANIMALS[id].name+'</b> '+c.clues[id])],['이유',[esc(f.reason)]]])}`,'museum-first-sort');
}
function inventionCard(record){
 const title=(record.title||'').trim(),intro=(record.purpose||'').trim().replace(/\s+/g,' ');
 return `<section class="museum-display museum-studio${intro.length>96?' long-intro':''}">
  <div class="museum-art-frame">${studioArtwork(record)}</div>
  <div class="gallery-statement">
   <h2 class="${title.length>16?'long-title':'short-title'}">${esc(title)}</h2>
   <p>${esc(intro)}</p>
   ${btn(icon('download')+' 작품 카드 저장','studio-download','gallery-save')}
  </div>
 </section>`;
}
function galleryRecords(s,c,done){
 if(c.id===5&&s.studioRecord)return inventionCard(s.studioRecord);
 const first=c.id===1?firstSortCard(s):'';
 const photos=c.id===3?galleryPhotoCollection(s):'';
 if(!done.length)return first||photos||`<div class="gallery-empty">${icon(ROOMS[c.id-1][0])}<p>전시 준비 중</p></div>`;
 if(c.id===3)return galleryBroadcast(s,done)+photos;
 return first+done.map(i=>{
  const d=s.campaign.records[`${c.id}-${i}`],m=commission(c.id,i),rows=missionRows(s,c.id,i,d);
  if(c.id===1)return observationCase(rows,d);
  if(c.id===4)return clueCase(rows,d);
  if(m.kind==='own-sort'){
   const groups=[['yes','O 칸'],['no','X 칸']].map(([key,name])=>'<b>'+name+'</b> '+(rows.filter(r=>d.answers[r.key]===key).map(r=>esc(r.label)).join(' · ')||'없음'));
   return displayCase(sortedSpecimens(rows.map(r=>r.animal),d.answers),`<p class="museum-criterion">${esc(SORT_KEYS[d.answers.criterion])}</p>${clueList([['단서',groups]])}`,'gallery-grouping');
  }
  // Older records without a drawing still have their own design results.
  if(m.kind==='retest'){
   const p=designProblem(s,i),name=(s.records.designs[i]||s.designs[i]).name;
   return displayCase(`<div class="museum-model">${retestDiagram(p,Number(d.answers.choice)||1)}</div>`,`<h2>${esc(name)}</h2><p>${esc(RETEST[p]?.reason||'')}</p>`,'gallery-legacy');
  }
  return displayCase(`<div class="museum-specimens">${['hen','bat'].map(specimen).join('')}</div>`,
   rows.map(r=>`<p>${d.answers[r.key]==='wings'?'둘 다 날개가 있어':chosen(r,d)}</p>`).join(''),'gallery-wings');
 }).join('');
}
function galleryRoom(s,c){
 const done=[0,1].filter(i=>campaignDone(s,c.id,i)),[symbol,label]=ROOMS[c.id-1],actions=[];
 if(c.id===1&&done.length&&firstSortDone(s)){
  const text=`내가 정한 첫 기준 · ${FIRST_SORT[s.firstSort.criterion].word}`;
  actions.push(btn(text,'first-gallery','quiet museum-first-toggle',`aria-pressed="false" data-off="${text}" data-on="주민 부탁 전시 보기"`));
 }
 if(s.completed.includes(c.id)&&!campaignDone(s,c.id,2)){
  actions.push(btn(done.length===2?'마지막 도전':'부탁 이어 하기','commission-open','quiet',`data-id="${c.id}" data-value="${done.length}"`));
 }
 return `<article class="museum-exhibit museum-room-${c.id}" data-room="${c.id}" data-room-icon="${symbol}" aria-label="${label}">
  ${galleryRecords(s,c,done)}
  ${actions.length?`<div class="museum-room-footer">${actions.join('')}</div>`:''}
 </article>`;
}
export function galleryView(s){
 return `<main id="main" tabindex="-1" class="record-gallery" aria-label="나의 전시관">
  <h1 class="sr-only">나의 전시관 · 주민의 부탁 ${requestCount(s)}/5</h1>
  <div class="museum-exhibits">${COMMISSIONS.map(c=>galleryRoom(s,c)).join('')}</div>
  <footer>${btn(icon('book')+' 탐험 일기','download','gallery-diary')}${galleryNext(s)}</footer>
 </main>`;
}
// The gallery is a stop on the way: it always offers the next place (or the certificate once all five are restored).
function galleryNext(s){if(restoredPlaces(s).length===5)return btn('탐험 인증서 보기 '+icon('arrow'),'ending','primary');const next=STAGES.find(t=>!restoredPlaces(s).includes(t.id)&&isStageOpen(s,t.id));return next?btn('다음 탐험: '+next.name+' '+icon('arrow'),'map','primary'):'';}
