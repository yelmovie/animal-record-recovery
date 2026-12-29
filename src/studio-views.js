import {normalizeStudio,studioIntroNext,STUDIO_LIMITS} from './studio.js';
import {strokeMarkup} from './studio-brush.js';
import {esc,icon,workshopArrow} from './presentation.js';

const action=(text,name,extra='')=>`<button type="button" class="btn studio-button" data-studio-action="${name}" ${extra}>${text}</button>`;
export function studioArtwork(value){const s=normalizeStudio(value);return `<svg class="studio-artwork" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 650" role="img" aria-label="${esc(s.title||'내 발명 그림')}"><rect width="1000" height="650" fill="#fff"/>${s.strokes.map(strokeMarkup).join('')}</svg>`;}
// Common colours first; the wheel, brightness and custom picker stay one tap away.
export const STUDIO_SWATCHES=[['#222222','검정'],['#d64541','빨강'],['#f2c230','노랑'],['#3f9a45','초록'],['#2f6fca','파랑'],['#8b5a2b','갈색']];
function drawingTools(s){const {color,width,tool}=s.tools;return `<div class="studio-toolbar" role="group" aria-label="그림 도구"><div class="studio-swatches" role="group" aria-label="자주 쓰는 색">${STUDIO_SWATCHES.map(([hex,name])=>`<button type="button" class="studio-swatch" data-studio-action="swatch" data-color="${hex}" style="--swatch:${hex}" aria-label="${name}" aria-pressed="${tool!=='eraser'&&color===hex}"></button>`).join('')}</div><button type="button" class="btn studio-button studio-color-button" data-studio-action="palette" popovertarget="studio-color-picker" aria-label="더 많은 색 고르기"><span class="studio-current-color" data-studio-current-color style="background:${esc(color)}"></span><span>더 많은 색</span></button><div class="studio-tools-scroll" tabindex="0" aria-label="펜 종류와 굵기 도구, 옆으로 넘겨 보기"><div class="studio-pen-types" role="group" aria-label="펜 종류">${[['pen','펜'],['pencil','연필'],['marker','마커'],['eraser','지우개']].map(([id,label])=>action(label,'tool',`data-studio-tool="${id}" aria-pressed="${tool===id}"`)).join('')}</div><label class="studio-width"><span>굵기 <output data-studio-width-label>${width}</output></span><input type="range" min="1" max="60" step="1" value="${width}" data-studio-width aria-label="펜 굵기"></label><svg class="studio-brush-preview" data-studio-brush-preview viewBox="0 0 120 64" role="img" aria-label="선 미리보기">${strokeMarkup({tool,color,width,points:[{x:30,y:32},{x:90,y:32}]})}</svg></div><div class="studio-history">${action('↶','undo','aria-label="마지막 선 되돌리기" title="되돌리기"')}${action('↷','redo','aria-label="되돌린 선 다시 그리기" title="다시 그리기"')}</div></div><div class="studio-color-picker" id="studio-color-picker" popover="auto"><div class="studio-color-picker-heading"><b>마음에 드는 색을 골라 봐</b><button type="button" class="studio-picker-close" popovertarget="studio-color-picker" popovertargetaction="hide" aria-label="색상판 닫기">×</button></div><div class="studio-color-wheel" data-studio-wheel role="slider" tabindex="0" aria-label="원형 색상판" aria-valuemin="0" aria-valuemax="360" aria-valuenow="0" aria-valuetext="${esc(color)}"><span class="studio-wheel-marker" data-studio-wheel-marker></span></div><p class="studio-wheel-hint">동그라미 안에서 원하는 색을 콕!</p><label class="studio-brightness"><span>밝기</span><input type="range" min="0" max="100" value="100" step="1" data-studio-brightness aria-label="색 밝기"><output data-studio-brightness-label>100%</output></label><label class="studio-custom-color"><span>직접 색 고르기</span><input type="color" value="${esc(color)}" data-studio-custom-color aria-label="직접 색 고르기"><output data-studio-color-label>${esc(color)}</output></label></div>`;}
export function studioView(value){
 const s=normalizeStudio(value),next=studioIntroNext(s);
 return `<section class="creative-studio studio-drawing" data-studio="drawing" data-next="${next}">
  ${drawingTools(s)}
  <div class="studio-paper-slot">
   <div class="studio-paper" data-studio-paper>
    <div data-studio-preview>${studioArtwork(s)}</div>
    <div class="studio-empty" ${next==='draw'?'':'hidden'} data-studio-empty><b>여기에 그려 봐</b>${workshopArrow('down')}</div>
    <svg class="studio-draw-surface" data-studio-surface tabindex="-1" viewBox="0 0 1000 650" aria-label="내 발명 그리기 도화지" role="img"><g data-studio-live></g></svg>
   </div>
  </div>
  <aside class="studio-notebook">
   <label class="studio-field"><span>작품 이름</span>
    <input type="text" data-studio-field="title" enterkeyhint="next" maxlength="${STUDIO_LIMITS.title}" value="${esc(s.title)}" placeholder="이름을 지어 줘">
   </label>
   <label class="studio-field"><span>한 줄 소개</span>
    <textarea rows="3" data-studio-field="purpose" maxlength="${STUDIO_LIMITS.purpose}" placeholder="어떤 동물의 특징을 어떻게 썼어?">${esc(s.purpose)}</textarea>
   </label>
   <div class="studio-drawing-footer">
    ${action(icon('download')+' 작품 내려받기','download')}
    <span data-studio-status role="status"></span>
   </div>
  </aside>
 </section>`;
}
