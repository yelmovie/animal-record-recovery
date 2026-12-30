import test from 'node:test';
import assert from 'node:assert/strict';
import {galleryView} from '../src/campaign-views.js';
import {completeFixture} from './fixtures/complete-state.mjs';
import {campaignFixture} from './fixtures/campaign-state.mjs';

test('gallery keeps five accessible rooms without duplicate labels and curator copy',()=>{
 const html=galleryView(completeFixture());
 assert.equal((html.match(/data-room="/g)||[]).length,5);
 assert.equal((html.match(/data-room-icon="/g)||[]).length,5);
 assert.doesNotMatch(html,/몸의 특징 전시대|내 기준 분류 정원|살아 있는 생태 방송|동물 기록 안내소|우리 생활 발명품 전시|전시 후기|소장번호|복구한 기록/);
 assert.match(html,/data-action="ending"/);
 assert.match(html,/data-action="download"/);
});
test('the fifth room shows only the original artwork, title, introduction and save action',()=>{
 const s=completeFixture();
 const title='<나의 발명품>',purpose='물갈퀴가 물을 밀어요. '.repeat(25);
 Object.assign(s.studioRecord,{title,purpose,audience:'이전 대상',inspiration:'이전 아이디어'});
 s.records.designs[0].name='연습용 이름';
 const before=JSON.stringify(s),room=galleryView(s).split('data-room="5"')[1].split('</article>')[0];
 assert.doesNotMatch(room,/연습용 이름|연습한 발명|이전 대상|이전 아이디어|museum-first-invention|내 상상이 전시된 작품|어린이 발명가|<나의 발명품>/);
 assert.match(room,/class="studio-artwork"/);
 assert.match(room,/&lt;나의 발명품&gt;/);
 assert.ok(room.includes(purpose.trim()));
 assert.equal((room.match(/data-action="studio-download"/g)||[]).length,1);
 assert.equal(JSON.stringify(s),before);
});
test('empty and unfinished rooms keep their continuation action and never invent a drawing',()=>{
 const html=galleryView(campaignFixture());
 assert.doesNotMatch(html,/studio-download|연습한 발명/);
 assert.match(html,/data-action="commission-open"/);
 assert.match(html,/data-action="map"/);
});
