# 이미지·글꼴·소리 출처

## 도구·라이선스 검토 (상업 배포 기준) · 2026-10-19

| 도구·자료 | 쓰는 곳 | 상업 이용 판단 | 근거 |
|---|---|---|---|
| Suno (Pro·Premier 구독) | 배경 음악 2곡 | 가능 | 사용자 확인: 두 곡(2026-10-19 18:40 생성) 모두 유료 구독 중 생성. 무료 요금제 곡은 비상업만 가능하므로 앞으로도 유료 구독 상태에서만 생성 |
| Higgsfield (Basic 유료 요금제) | 주민 스프라이트·장면 배경·동물 그림·영상 | 가능 | 유료 크레딧으로 생성 |
| Meshy (유료 요금제) | 동물 3D 모형 | 가능 | 유료 크레딧으로 생성(무료 요금제 결과물은 CC BY 4.0이라 해당 없음) |
| OpenAI 이미지 생성(ChatGPT image_gen, Codex 내장 image_gen) | 지도·장면 그림, 제목 그림, 주민 초상화·도구 그림(v2) | 가능 | OpenAI 이용약관상 출력물 권리는 사용자에게 |
| 사용자 제공 ChatGPT 그림 (2026-09-23 `ChatGPT Image …png`, 2026-10-07 `image/chatgpt_2026-10-07_latest_*.png`) | 마을 지도·건물 복구 조각·하루·모리·주민 시트·지도 표시, 모리 시트·생태 디오라마·수사실 배경 | 확인 필요 (2026-10-20) | 원본 파일과 가공 과정은 아래 "런타임 에셋 출처 보충"에 기록. 생성한 계정·요금제와 계약상 권리 주체 기록이 저장소에 없음 — 사용자 확인 |
| 사용자 제공 생성 영상 6종 (`gemini_generated_video_*.mp4`) | 동물 움직임 영상(낙타·펭귄 제외) | 확인 필요 (2026-10-20) | 생성 모델·요금제 기록 없음(아래 2026-10-18 기록) — 사용자 확인 |
| Pixabay 효과음 9종 (2026-10-20 `drop.mp3`, 2026-12-06 `retry.mp3` 사용 중지로 11→9) | 효과음 | 가능 | Pixabay Content License(출처 표기 불필요·상업 이용 가능) |
| 직접 만든 오답음 `sfx/wrong.mp3` (2026-12-06) | 오답·다시 해 보기 | 가능 | 외부 음원·생성 서비스 없이 코드로 합성(Claude가 Node 스크립트로 사인파 배음 합성, 권리는 프로젝트 소유). 아래 "오답음" 절 |
| 과학34 공통 효과음 라이브러리 CC0 8종 (2026-11-17) | 지도 악당 효과음 | 가능 | CC0 1.0(원본 페이지 재확인). 아래 "지도 악당 효과음" 표 |
| 과학34 공통 효과음 라이브러리 CC0 5종 (2026-11-18) | 성취 카드 효과음 | 가능 | CC0 1.0(원본 페이지 재확인). 아래 "성취 카드" 표 |
| 나눔스퀘어 네오 | 글꼴 | 가능 | NAVER, SIL OFL 1.1, 원문 `fonts/NanumSquareNeo-OFL.txt` 동봉 |
| three.js | 3D 표시 | 가능 | MIT License |
| Remotion | 쓰지 않음 | 해당 없음 | `package.json`·백업 package.json·코드에 사용 흔적 없음(영상은 ffmpeg로 편집) |
| CC BY-NC·ND 자료, 유료 폰트 | 쓰지 않음 | 해당 없음 | — |

AI로만 만든 결과물은 저작권 보호가 제한될 수 있다. 상업 이용 가능 여부와 저작권 등록 가능 여부는 별개다.

- 2026-10-15 `adventure/`: 지도·하루·장비 상자·작업대·오리·나비·금붕어 총 7종을 OpenAI 기본 이미지 생성 도구로 제작. 생성 입력은 `docs/ADVENTURE-ASSET-PROMPTS.json`, 적용 위치는 `docs/ASSETS.md` 참고. PNG 원본은 D: 프로젝트에 보관한다.
- 게임 기획·제작 표시는 동일 사용자의 참고 프로젝트 `1udangtangtang`과 같이 옐샘으로 정리했다. 계약상 권리 범위 확인 기록을 대신하는 것은 아니다.

- 기존 연구소·모리·동물 시트·생태 배경: 사용자가 제공한 ChatGPT 이미지 파일. 원본 대응은 `docs/ASSETS.md` 참고. 계약상 권리 주체와 상업적 납품 범위는 확인 전이다.
- `generated/*.png`: 2026-10-14 OpenAI 이미지 생성 도구로 이 프로젝트를 위해 생성한 기본 이미지 11종. 정확한 원생물 표본 대신 쓰는 자료가 아니다.
- WebP: 위 원본을 sharp로 변환. 별도의 외부 스톡 다운로드 없음.
- 지도·아이콘·연못 물 모양: 프로젝트 Canvas/SVG 코드로 제작.
- 글꼴: 나눔스퀘어 네오(NAVER), SIL OFL 1.1. 원본 출처와 해시는 `fonts/NanumSquareNeo-SOURCE.json`에 있다. `fonts/landing-regular.woff2`, `fonts/landing-bold.woff2`는 같은 글꼴에서 첫 화면에 쓰는 글자를 추린 서브셋이며, 수정본 내부 이름은 Animal Record Landing이다. 2026-12-17부터 첫 화면도 아래 `ui-*` 서브셋을 쓰므로 이 두 파일은 배포본에 넣지 않는다.
- 2026-11-13 웹용 사본: 관찰 영상 8개는 기존 MP4를 960×540 H.264로 다시 압축했다. 재생 길이와 프레임 수는 그대로다. 공통 배경과 생태 돔 텍스처의 `-web.webp`도 기존 이미지에서 만들었다. 원본 파일은 보존한다.
- `fonts/ui-regular.woff2`와 `fonts/ui-bold.woff2`는 같은 나눔스퀘어 네오에서 앱에 쓰는 글자를 추린 서브셋이다. 수정본 내부 이름은 Animal Record UI이고, 나머지 글자에는 전체 글꼴을 사용한다.

- 이전 버전 글꼴(본문): Pretendard 1.3.9 — Copyright (c) 2021 Kil Hyung-jin, SIL Open Font License 1.1, Reserved Font Name "Pretendard". 2026-10-16 공식 npm 패키지 `pretendard@1.3.9`(github.com/orioncactus/pretendard)의 배포본 `Pretendard-Regular/Bold.subset.woff2`(KS X 1001 한글 2,350자 서브셋, 수정 없음)를 `fonts/`에 셀프호스팅하고 라이선스 원문 `fonts/Pretendard-OFL.txt`를 함께 둔다. 서브셋에 없는 글자는 운영체제 기본 한글 글꼴로 표시된다.
- 이전 버전 글꼴(제목·버튼): Jua — Copyright (c) 2017 Woowahan Brothers Corp., SIL Open Font License 1.1, Reserved Font Name "Jua". Google Fonts 배포본(korean/latin 서브셋, 수정 없음)을 `fonts/`에 셀프호스팅하고 라이선스 원문 `fonts/Jua-OFL.txt`를 함께 둔다. 외부 CDN 요청 없음. (배달의민족 주아체와는 다른 Google Fonts 배포본)
- 초기 효과음: Web Audio 합성. 현재는 아래 Pixabay 음원과 로딩 실패 시 합성 대체음을 사용한다.

앱 화면에 생성형 AI 이미지 안내가 있다. 권리 귀속·표시 주체·배포 플랫폼은 납품 계약으로 확정해야 하며 이 문서는 새로운 이용 허락을 부여하지 않는다.

## 효과음 (2026-10-17 추가)

위의 "효과음: 사인파 합성, 외부 음원 없음" 항목은 이제 맞지 않는다. 아래 Pixabay 효과음을 쓰고(처음 6종, 2026-10-19 5종 추가, 2026-10-20 `drop.mp3` 사용 중지 → 현재 10종), `src/audio.js`의 합성음은 파일을 불러오지 못했을 때와 카드 놓기 소리에만 나온다. 모두 Pixabay Content License(출처 표기 불필요, 상업적 사용 가능)이며 원본을 수정하지 않았다.

| 파일 | 쓰는 곳 | 출처 | 제작자 | 확보일 |
|---|---|---|---|---|
| sfx/tap.mp3 | 버튼 누를 때 | https://pixabay.com/sound-effects/film-special-effects-bubble-pop-06-351337/ | Universfield | 2026-10-17 |
| sfx/correct.mp3 | 활동 완료 | https://pixabay.com/sound-effects/technology-puzzle-game-correct-answer-508718/ | cartoon_music | 2026-10-17 |
| ~~sfx/retry.mp3~~ (2026-12-06 사용 중지, 파일은 그대로 둠: 성공 차임처럼 들려 `sfx/wrong.mp3`로 교체) | 다시 살펴보기(오답·힌트) | https://pixabay.com/sound-effects/technology-notification-wrong-answer-508690/ | cartoon_music | 2026-10-17 |
| sfx/star.mp3 | 별이 위쪽 별 칸에 도착 | https://pixabay.com/sound-effects/film-special-effects-collect-points-190037/ | Liecio | 2026-10-17 |
| sfx/stamp.mp3 | 복구 완료 도장 | https://pixabay.com/sound-effects/film-special-effects-stamp-81635/ | freesound_community | 2026-10-17 |
| sfx/fanfare.mp3 | 장소 복구 팡파르 | https://pixabay.com/sound-effects/musical-level-up-fanfare-151765/ | Universfield | 2026-10-17 |
| sfx/talk.mp3 | 마을 주민에게 말 걸기 | https://pixabay.com/sound-effects/film-special-effects-retro-blip-236676/ | driken5482 | 2026-10-19 |
| sfx/step.mp3 | 마을에서 하루가 걸을 때 발걸음 | https://pixabay.com/sound-effects/film-special-effects-walk-on-grass-1-291984/ | joentnt | 2026-10-19 |
| sfx/door.mp3 | 건물(활동)에 들어갈 때 | https://pixabay.com/sound-effects/household-opening-door-411632/ | soundreality | 2026-10-19 |
| sfx/page.mp3 | 가방·설정·도구 창 열기 | https://pixabay.com/sound-effects/film-special-effects-turn-a-page-336933/ | creatorshome | 2026-10-19 |
| ~~sfx/drop.mp3~~ (2026-10-20 사용 중지 → `_unused/sfx/`, 틀린 소리처럼 들려 합성음으로 교체) | 카드를 끌어다 놓을 때 | https://pixabay.com/sound-effects/film-special-effects-ui-drop-success-521938/ | soundshelfstudio | 2026-10-19 |

## 지도 악당 효과음 (2026-11-17 추가, CC0)

지도 악당 조우의 공격·타격·퇴장·등장·접촉·전체 격퇴 소리. 과학34 공통 효과음 라이브러리(`_shared/sfx-library-20261117/`)에서 골라 이름만 바꿔 복사했다(가공은 라이브러리에서 한 무음 제거·음량 정규화뿐). 모두 CC0 1.0이며 라이브러리 작성 때 원본 페이지에서 라이선스를 다시 확인했다. 출처 표기 의무는 없지만 기록으로 남긴다. 위 Pixabay 효과음 10종은 출처·라이선스(Pixabay Content License, 상업 이용 가능)가 기록돼 있고 경로도 정상이라 그대로 둔다. 파일을 불러오지 못하면 `src/audio.js`의 합성음으로 대신한다.

| 파일 | 쓰는 곳 | 라이브러리 파일 | 원본 제목 · 제작자 | 원본 페이지 |
|---|---|---|---|---|
| sfx/encounter-swing.mp3 | 공격 버튼으로 공격 시작(휙) | `sfx/attack-swing-03.mp3` | SWOSH-01 44.1kHz.flac · qubodup | https://freesound.org/people/qubodup/sounds/59988 |
| sfx/encounter-one.mp3 | 1타 명중(콩) | `sfx/hit-light-03.mp3` | Pop 1.ogg · javapimp | https://freesound.org/people/javapimp/sounds/439184 |
| sfx/encounter-two.mp3 | 2타 명중(통통 튀는 팝) | `sfx/hit-light-01.mp3` | TOONY pops.wav · mikala_oidua | https://freesound.org/people/mikala_oidua/sounds/321163 |
| sfx/encounter-heavy.mp3 | 3타 명중(푹신한 큰 타격) | `sfx/hit-heavy-02.mp3` | Loud Pillow Hit 2.wav · saturdaysoundguy | https://freesound.org/people/saturdaysoundguy/sounds/388035 |
| sfx/encounter-exit.mp3 | 악당이 덤불로 달아남(사락) | `sfx/leaf-rustle-03.mp3` | leafpilehit.wav · j1987 | https://freesound.org/people/j1987/sounds/106130 |
| sfx/encounter-appear.mp3 | 악당이 지도에 처음 보일 때(작은 뽁, 페이지당 악당마다 한 번) | `sfx/villain-appear-02.mp3` | Mouth Pop 1 · michorvath | https://freesound.org/people/michorvath/sounds/269501 |
| sfx/encounter-contact.mp3 | 하루·모리가 악당에 닿아 움찔(툭, 둘 다 닿아도 한 번) | `sfx/hurt-bump-01.mp3` | LowHit_01.wav · Faulkin | https://freesound.org/people/Faulkin/sounds/336495 |
| sfx/encounter-victory.mp3 | 다섯 악당을 모두 물리쳐 피날레 영상이 열릴 때(영상은 음소거라 겹치지 않음) | `sfx/victory-jingle-04.mp3` | game-win.mp3 · mickleness | https://freesound.org/people/mickleness/sounds/269198 |

## 성취 카드 (2026-11-18 추가)

지도 악당을 세 번 맞혀 물리치면 받는 성취 카드 5장의 그림과 소리.

- 그림 `reward-cards/card-{1..5}-*.webp`(640×960), `reward-cards/thumb-{1..5}-*.webp`(96×144): 2026-11-18 ChatGPT 앱의 Codex 내장 이미지 도구(GPT 이미지)로 이 프로젝트를 위해 생성했다. 하루 전신 그림(`adventure/explorer.webp`)·모리 시트(`raccoon.webp`)와 각 장소의 활동 배경을 화풍 참고로 붙였다. 글자 없이 생성했고 테두리·별·이름은 코드(`src/reward-cards.js`, `src/reward-cards.css`)로 올린다. 원본 PNG는 `_scratch/reward-cards-20261118/gen/02/`에 있다.
- 소리: 과학34 공통 효과음 라이브러리(`_shared/sfx-library-20261117/`)에서 이름만 바꿔 복사했다(가공은 라이브러리에서 한 무음 제거·음량 정규화뿐). 모두 CC0 1.0이며 라이브러리 작성 때(2026-11-17) 원본 페이지에서 라이선스를 다시 확인했다. 파일을 불러오지 못하면 `src/audio.js`의 합성음으로 대신한다.

| 파일 | 쓰는 곳 | 라이브러리 파일 | 원본 제목 · 제작자 | 원본 페이지 |
|---|---|---|---|---|
| sfx/card-whoosh.mp3 | 카드가 날아올 때·보관함 칸으로 날아갈 때(휙) | `sfx/wind-whoosh-03.mp3` | Slow Swosh 40 · qubodup | https://freesound.org/people/qubodup/sounds/60027 |
| sfx/card-reveal.mp3 | 카드 공개(브론즈·실버·골드, 반짝) | `sfx/reward-01.mp3` | Fantasy_ui_Button_3.wav · ZenithInfinitiveStudios | https://freesound.org/people/ZenithInfinitiveStudios/sounds/376745 |
| sfx/card-epic.mp3 | 카드 공개(홀로·레전드, 긴 징글) | `sfx/reward-03.mp3` | Achievement Happy Beeps Jingle · CogFireStudios | https://freesound.org/people/CogFireStudios/sounds/619838 |
| sfx/card-slot.mp3 | 카드가 보관함 칸에 들어갈 때(톡) | `sfx/pickup-01.mp3` | item-pickup-v1.wav · DeltaCode | https://freesound.org/people/DeltaCode/sounds/678384 |
| sfx/card-complete.mp3 | 다섯 장을 모두 모았을 때(마지막 악당이면 「전부 퇴치」 축하음. 피날레 곡은 이 소리가 끝난 뒤) | `sfx/victory-jingle-01.mp3` | Game Success Fanfare Short · el_boss | https://freesound.org/people/el_boss/sounds/677858 |

2026-11-19 소리 2차 수정에서 같은 라이브러리(CC0 1.0, 라이브러리 `manifest.json`·`CREDITS.md` 기록 그대로)에서 이름만 바꿔 더 복사했다.

| 파일 | 쓰는 곳 | 라이브러리 파일 | 원본 제목 · 제작자 | 원본 페이지 |
|---|---|---|---|---|
| sfx/unlock.mp3 | 지도에 새 장소가 처음 열릴 때(찰칵, 한 번) | `sfx/open-03.mp3` | maximize_003 · Kenney | https://kenney.nl/assets/interface-sounds |
| sfx/unlock-sparkle.mp3 | 위 소리 0.12초 뒤 반짝 | `sfx/twinkle-03.mp3` | Fantasy_ui_Button_2.wav · ZenithInfinitiveStudios | https://freesound.org/people/ZenithInfinitiveStudios/sounds/376746 |
| sfx/jump.mp3 | 이어달리기 숲과 들 길에서 뛰어오를 때(휙) | `sfx/wind-whoosh-02.mp3` | swosh windy 36.flac · qubodup | https://freesound.org/people/qubodup/sounds/60023 |

## 동물 그림 추가 (2026-10-17)

`adventure/bee.webp`, `snail.webp`, `bat.webp`, `hen.webp`: Higgsfield의 GPT Image 2.5 모델로 이 프로젝트를 위해 생성했다. 기존 `generated/frog.png`를 화풍 참고 이미지로 넣었다. 흰 배경은 프로젝트 스크립트로 투명하게 바꾸고 WebP로 줄였다. 투명 PNG 원본은 `D:/iscreammedia_sc34/_scratch/hf-animals/`에 있다. 분류 게이트·미확인 기록 수사실의 후보 동물로 쓴다.

## three.js (2026-10-17 추가)

- `src/vendor/three/three.module.min.js`, `three.core.min.js`: three.js r181(0.181.1), MIT License, Copyright 2010-2025 three.js authors. 공식 npm 패키지 `three@0.181.1` 배포본을 수정 없이 넣었고 라이선스 원문은 같은 폴더 `LICENSE.txt`. 학교망에서 CDN이 막혀도 되도록 외부 요청 없이 프로젝트 안에서 불러온다.
- 02 관찰 스캐너의 3D 동물(개구리·게·오리·토끼)은 외부 모델 없이 `src/scanner3d.js` 코드로 만든 도형 조합이고, 표면 무늬도 코드로 그린 캔버스 텍스처다.
- (2026-10-17 추가) `src/vendor/three/GLTFLoader.js`, `BufferGeometryUtils.js`: 같은 three.js r181 배포본의 `examples/jsm`에서 가져와 `import` 경로만 프로젝트 안 파일로 바꿨다(MIT).

## 3D 동물 모델 (2026-10-17 추가)

`models/*.glb` 6종(개구리·게·오리·토끼·나비·바다 물고기)은 Meshy API(image-to-3D, 모델 `latest`=Meshy 7.1, 2K 텍스처, 1개당 30크레딧, 합계 180크레딧)로 이 프로젝트를 위해 생성했다. 입력 이미지는 이 프로젝트의 기존 생성 그림이다: `generated/frog.png`, `generated/crab.png`, `generated/rabbit.png`, `adventure/duck.png`, `adventure/butterfly.png`, `generated/marine_fish.png`. 생성 원본(수십만 삼각형, 20~120MB)은 `D:\iscreammedia_sc34\_scratch\meshy\out`에 두고, Blender 5.2를 창 없이 돌려(`_scratch\meshy\tidy.py`) 메시를 하나로 합치고, 삼각형을 줄이고(관찰 동물 1만2천, 돔 전용 나비·물고기 6천), 텍스처를 1024/512 WebP로 줄여 GLB로 내보냈다. 압축(Draco 등)은 디코더 파일이 따로 필요해서 쓰지 않았다. 코드로 만든 도형 동물(`src/scanner3d.js`의 MODELS)은 GLB를 불러오는 동안과 불러오지 못했을 때만 보인다.
- (추가) 낙타·펭귄(`models/camel.glb`, `penguin.glb`, 06 돔 전용)은 기존 그림이 없어서 Meshy text-to-image(`nano-banana-2`, 배경 제거, 1장 6크레딧)로 기존 그림과 같은 사실적 도감풍 그림을 먼저 만들고, 그 그림으로 image-to-3D(30크레딧)를 돌렸다. 블렌더로 6천 삼각형·512 텍스처로 줄였다. 입력 그림은 `D:\iscreammedia_sc34\_scratch\meshy\out\*-input.png`. 3D 동물 8종 전체 Meshy 사용량 252크레딧.

## 전시관 메인 이미지 · 2026-10-18

`assets/adventure/museum-opening.png`는 OpenAI 기본 이미지 생성 도구(image_gen)로 생성했다. WebP 배포본은 같은 폴더의 `museum-opening.webp`이며, 기존 sharp를 사용해 quality 88로 인코딩했다. 원본은 유지했다. 메인 화면과 개인 전시관 헤더에 사용한다. 프롬프트와 경로는 `docs/MUSEUM-ASSET-PROMPT-20261018.json`에 보관했다. 주민 스프라이트·동물 도감·복구 지도는 기존 자산을 재사용했다.


## 사용자 제공 교체 모델 · 2026-10-18

개구리·게·토끼·물고기·오리·낙타·펭귄의 기존 GLB를 사용자가 새로 제공한 Meshy GLB로 교체했다. 원본은 `models/source/20261018/`, 이전 모델은 `docs/backups/models-before-20261018/`에 보관한다. 세부 변환 설정·출처 파일명·SHA256은 `docs/MODELS-20261018.json`과 안내 문서에 기록했다. 위 2026-10-17의 축소 수치는 이전 버전에 대한 기록이다. 새 밑그림 3종은 내장 image_gen으로 생성했으며 `assets/model-references-20261018/`에 저장했다.


## 태블릿·발명 화면 보강 · 2026-10-18

현재 `adventure/museum-opening.webp`는 기존 남자아이 탐험가를 참고해 image_gen으로 다시 그린 버전이다. `adventure/terrain-atlas.webp`는 숲·풀·모래·눈·물·나무껍질 6개 표면, `adventure/workshop-atlas.webp`는 바탕 제품·부품·동물 특징 9개를 위한 image_gen 생성 이미지다. 공방 이미지는 균일한 아이보리 바탕으로 재생성해 외곽 잔여색을 없앴다. WebP 변환은 Pillow로 색상 편집 없이 수행했다. UI의 부품 이동, 도해 화살표와 글자는 코드로 유지했다. 기존 3D 8종 교체 결과는 유지하며 새로운 Meshy 생성은 실행하지 않았다.

2026-10-18 로딩 변경: 관찰·생태돔의 임시 도형 선표시를 제거했다. 실제 GLB가 준비되기 전에는 로딩 안내를 사용하고, 불러오기 실패 시 2D 학습 화면으로 전환한다.

## 생태돔 자연물·공방 지붕 보정 · 2026-10-18

`adventure/dome-ground.webp`(연속된 다섯 환경의 바닥), `adventure/nature-materials.webp`(바위·얼음·선인장·흙 2×2 표면)는 내장 image_gen으로 생성하고 sharp로 WebP 변환했다. 연잎과 갈대는 기존 `generated/lotus_leaf.webp`, `generated/reed.webp`를 재사용했다. 바위·얼음·선인장의 입체 형태는 코드로 만들었다.

공방 지붕은 기존 지도에 대한 image_gen 편집 결과에서 지붕 영역만 합성했다. `village/map-base.webp`, `map-restored.webp`, `restore-5.webp`에 같은 지붕을 반영했으며 원본은 `docs/backups/roof-before-20261018/`에 보관했다. 지붕 밖 픽셀은 유지했다.

## 사용자 제공 동물 움직임 영상 · 2026-10-18

`videos/motion/*.mp4` 6종은 사용자가 제공한 생성 영상이다. 파일명은 `gemini_generated_video_*.mp4`이며 생성 모델·과금 내역은 확인하지 않았다. 원본은 `files/videos/source-20261018/`에 보관했다. 관찰 가능한 앞부분을 추출하여 H.264 CRF 20·720p·무음·faststart로 변환했고 원본의 표식은 유지했다. 나비가 화면 밖으로 사라지는 후반부는 배포본에서 제외했다. 원본 SHA256과 대응표는 `docs/MOTION-VIDEOS-20261018.json`에 있다. 위 사용자 제공 6종의 정리 과정에서는 생성 API를 호출하지 않았다. 이후 추가 생성한 낙타·펭귄·이야기 영상은 아래 별도 기록을 따른다.

건물 역할 변경: 기존 책 건물 복구 이미지는 `village/restore-gallery.webp`, 기존 왼쪽 공방 복구 이미지는 `restore-4.webp`로 재사용했다. 새 5장 플라스크 건물 복구 이미지는 기존 `map-restored.webp`의 해당 영역에서 추출했다.

- 낙타·펭귄 움직임 영상(`videos/motion/camel.*`, `penguin.*`): 2026-10-18 사용자의 추가 요청으로 Higgsfield Kling v3.0 Pro에서 각각 5초, 무음으로 생성. 기존 3D 동물의 외형을 확인해 텍스트에 반영했으며 원본 입력 이미지를 사용한 생성은 아님. 생성 요청 및 작업 ID: `docs/EXTRA-MOTION-VIDEO-JOBS-20261018.json`. 로컬 H.264/faststart 변환, 실제 프레임을 확인한 관찰 시점 적용. 과학 측정 영상이 아닌 AI 생성 관찰 자료.

## 마을 인트로·아웃트로 · 2026-10-18

`story/intro-01.webp`~`outro-04.webp` 초기 이미지 8장은 기존 하루·모리와 마을 건물을 참고해 image_gen으로 생성했다. 이후 사용자 요청으로 Higgsfield Kling v3.0 Pro에서 8컷을 생성해 인트로·아웃트로 각 24초로 편집했다. 전신·얼굴·의상과 건물 역할의 일관성을 프롬프트에 고정했고, 영상 내 UI·한글 글자는 생성하지 않았다. 자막은 앱 코드에서 표시한다. 원본은 `files/videos/story-source-20261018/`, 완료 작업 ID·결과 URL은 `docs/STORY-VIDEO-RESULTS-20261018.json`에 보관한다. 자세한 구성은 `docs/INTRO-OUTRO-VIDEO-PROMPTS.md`를 참고한다.

## 마을 주민 픽셀 스프라이트 · 2026-10-19

`village/npc-{researcher,curator,ranger,detective,engineer}.webp`: 마을 지도에서 3D 느낌 초상화가 픽셀 마을과 어울리지 않아 Higgsfield GPT Image 2.5(high, 투명 배경)로 다시 생성했다. 참고 이미지는 하루 스프라이트 시트(`village/haru.webp`, 화풍)와 기존 주민 초상화(`residents/*-v2.webp`, 인물 외형) 두 장. 생성 후 여백을 자르고 높이 220px 무손실 webp로 저장. 의뢰 화면의 큰 초상화는 기존 `residents/*-v2.webp`를 그대로 쓴다. 작업 ID: researcher 20412e09, curator fe7a3328, ranger 417ff23d, detective 03b97afb, engineer 6282499f. 원본 PNG는 `D:/iscreammedia_sc34/_scratch/npc/`.

## 배경음 · 2026-10-19

사용자가 Suno로 만들어 프로젝트에 넣어 준 곡 2개. 원본은 `files/music-source-20261019/`(깃 제외), 웹용은 앞뒤 무음 제거·음량 맞춤(-20 LUFS)·112kbps로 다시 인코딩했다.

| 파일 | 원래 제목 | 쓰는 곳 |
|---|---|---|
| music/village-theme.mp3 | Curious Little Step (Suno, seoulmovie) | 게임 전체 배경음(아웃트로 제외) |
| videos/story/outro.mp4 음성 트랙 | Laid-Back Groove (Suno, seoulmovie) 2:26~2:50 | 아웃트로(파이널) 음악. 조용한 구간이 끝나고 커지는 순간이 16초 "드디어 문이 열렸어!"에 오도록 잘라 영상에 합침. 무음 원본은 `files/videos/outro-silent-20261018.mp4` |
| music/finale-theme.mp3 | Laid-Back Groove (Suno, seoulmovie) 전체 3:47 | 2026-11-19부터 파이널 곡으로 따로 재생: 지도 파이널 창(영상은 무음)이 열려 있는 동안과 탐험 인증서(엔딩) 화면. 처음부터 반복 재생. 2026-10-19에 만든 웹용 전체본(`_unused/music/workshop-theme.mp3`, -20.1 LUFS, 112kbps)을 다시 인코딩하지 않고 이름만 바꿔 옮김 |

설정 창의 배경음·효과음 슬라이더로 따로 조절하고, '소리' 스위치를 끄면 둘 다 멈춘다. 상업적 사용 가능 여부는 Suno 계정 요금제를 따른다(유료 요금제에서 만든 곡만 상업 이용 가능).

2026-11-19 갱신(위 표의 「쓰는 곳」 보충): `music/village-theme.mp3`는 아웃트로 영상·지도 파이널 창·탐험 인증서 화면을 뺀 나머지 전체에서 난다. 인트로 영상(`videos/story/intro-light-web.mp4`) 소리에는 마을 곡이, 아웃트로 영상(`videos/story/outro-web.mp4`) 소리에는 파이널 곡이 섞여 있어서 두 영상이 재생되는 동안에는 따로 트는 곡을 멈춘다(파형 대조로 확인). 대사가 나오는 동안 배경음은 멈추지 않고 0.25배로 줄어든다.

## 활동 장면 배경 · 2026-10-19

`scenes/{compare,sorting,verify,link,experiment,showcase}.webp`: 그림 없이 CSS 칸만 있던 활동 6개(1장 비교, 2장 분류·검증, 3장 생활 잇기, 5장 실험 비교·작품 소개)의 배경. Higgsfield GPT Image 2.5(high, 16:9)로 생성, 참고 이미지는 `investigation.webp`·`adventure/museum-opening.webp`(화풍). 1600px WebP(q80)로 줄임. 작업 ID: compare 2ab985e8, sorting c80aba04, verify cc9a7d40, link b49a89a3, experiment e207af88, showcase 1a34fd86. 원본 PNG는 `D:/iscreammedia_sc34/_scratch/scenes/`.

`scenes/{letter-paper,museum-wall,request-hall,exhibit-plaque}.webp` (2026-10-20): 주민 편지지, 전시관 벽, 주민의 부탁 전시실 배경, 전시 설명판(나무 액자). Higgsfield GPT Image 2.5(글자 없음 지시)로 생성, 참고 이미지 없이 프롬프트만. 편지지 900px·배경 1920px WebP(q82), 설명판은 초록 벽을 지워 투명 처리 후 900px WebP. 작업 ID: letter 4e37e378, museum-wall 101baa77, request-hall 1927a1ab, plaque 148c6b26. 원본 PNG는 `D:/iscreammedia_sc34/_scratch/hf/`.

## 런타임 에셋 출처 보충 · 2026-10-20

`scripts/build.mjs` 배포 목록과 대조해 이 문서에 파일 이름으로 적혀 있지 않던 에셋을 채웠다. 근거는 깃 기록(`git log --follow`), `ASSETS.md`·`docs/ASSETS.md`, `docs/HANDOFF.md`, `docs/visual-polish-v2.md`, `docs/landing-title.md`, 그리고 가공 스크립트(`D:/iscreammedia_sc34/_scratch/village/*.py`, `output/prepare-art-v2.mjs`)다. 새로 생성하거나 내려받은 것은 없다.

### 첫 버전 사용자 제공 그림 (2026-09-23 원본, 깃 첫 커밋 2026-10-17 `8d1fda5`)

| 파일 | 원본 | 만든 방법 | 상업 이용 |
|---|---|---|---|
| `raccoon.webp` | 사용자가 넣어 준 `ChatGPT Image 2026년 9월 23일 오후 07_01_41 (2).png` | 모리(너구리) 표정·행동 시트. sharp로 WebP 변환 | 확인 필요 — 생성 계정·요금제 기록 없음 |
| `biomes.webp` | 같은 묶음의 `07_02_48 (2).png` | 숲·연못·해안 디오라마 시트. sharp로 WebP 변환 | 확인 필요 — 위와 같음 |
| `investigation.webp` | 같은 묶음의 `07_00_52 (7).png` | 수사실 배경. sharp로 WebP 변환 | 확인 필요 — 위와 같음 |

원본 PNG는 2026-10-18 사용자 요청 정리 때 삭제됐다(`docs/ASSET-CLEANUP-20261018.json`). 대응표는 `ASSETS.md`.

### 픽셀 마을 (2026-10-17 `224bc68`)

원본은 사용자가 프로젝트 `image/` 폴더에 넣어 둔 ChatGPT 그림 `chatgpt_2026-10-07_latest_NN.png`다. 원본 PNG는 2026-10-18 정리 때 삭제됐다(`docs/ASSET-CLEANUP-20261018.json`에 01~10 목록). 가공은 Python Pillow 스크립트(`D:/iscreammedia_sc34/_scratch/village/`)로 했고 그림을 새로 그리지 않았다.

| 파일 | 원본 | 만든 방법 |
|---|---|---|
| `village/map-base.webp` | `latest_01` | 그림 속 캐릭터를 주변 픽셀로 지우고(`erase_chars.py`) 1600×900 WebP(q80). 2026-10-18 공방 지붕 보정은 위 기록 |
| `village/map-restored.webp` | `latest_02` | 위와 같음(복구된 마을 그림) |
| `village/restore-1.webp`·`restore-2.webp`·`restore-3.webp`·`restore-core.webp` | `latest_02`(복구 지도) | 건물 영역을 잘라 가장자리를 부드럽게 한 덮개(`make_restore.py`). `restore-4`·`5`·`gallery`의 2026-10-18 역할 변경은 위 기록 |
| `village/haru.webp` | `latest_04`(하루 걷기 시트) | 칸을 찾아 발 바닥선을 맞추고 줄여 4방향 시트로 정리(`make_chars.py`) |
| `village/mori.webp`·`researcher.webp`·`ranger.webp`·`engineer.webp` | `latest_05`(주민 시트) | 위와 같은 방법으로 캐릭터별 시트로 분리 |
| `village/marker-{talk,enter,lock,unlock,sparkle}.webp` | `latest_10`(지도 표시 아이콘) | 아이콘별로 잘라 WebP(`make_markers.py`) |
| `village/village.json` | — | 길·건물·주민 자리 데이터. 스크립트(`make_json.py`)와 코드 수정으로 만든 프로젝트 데이터 |

상업 이용: **확인 필요** — ChatGPT로 만든 그림이라는 것은 파일명으로 확인되지만, 누가 어떤 계정·요금제로 만들었는지와 납품 계약상 권리 주체는 저장소에 기록이 없다. 사용자 확인.

### 주민 초상화·도구 그림·복구 장면 v2 (2026-10-19 `b6ea22a`)

- `residents/{researcher,curator,ranger,detective,engineer}-v2.webp`: Codex 내장 image_gen(OpenAI 이미지 생성)으로 만든 5명 한 장짜리 투명 시트(`output/residents-source-v2.png`)를 투명 영역 기준으로 잘라 WebP로 줄였다(`output/prepare-art-v2.mjs`, 다시 그리거나 색을 바꾸지 않음). 화풍 참고: `adventure/explorer.webp`, `raccoon.webp`. 프롬프트 원문은 `docs/visual-polish-v2.md`.
- `tools/{1,2,3,4,5}-v2.webp`: 같은 도구로 만든 탐사 도구 5개 시트(`output/tools-source-v2.png`)를 같은 방법으로 분리. 화풍 참고: `adventure/field-kit.webp`. 프롬프트 원문은 `docs/visual-polish-v2.md`.
- `village/recovery-{1,2,3,4,5}-v2.webp`: 새로 생성하지 않았다. 기존 `village/map-restored.webp`에서 해당 건물과 주변 길을 잘라낸 것(`docs/visual-polish-v2.md`).
- 상업 이용: 가능(위 검토표의 OpenAI 이미지 생성 항목). 생성 계정의 요금제 기록은 없다.

### 첫 화면 제목 그림 (2026-10-19 `b6ea22a`)

- `adventure/title-logo-v1.webp`: Codex 내장 image_gen(OpenAI 이미지 생성)으로 만든 '동물기록 복구작전' 제목 글자 그림. 원본 `output/imagegen/animal-record-title-concept-v1.png`, 프롬프트 `output/imagegen/animal-record-title-concept-v1.prompt.txt`(`output/`은 깃 제외). 1200×800, 투명 배경 WebP. 자세한 기록은 `docs/landing-title.md`.
- 상업 이용: 가능(위 검토표의 OpenAI 이미지 생성 항목).

### 개념 영상 5편 (2026-10-21)

| 파일 | 만든 방법 |
|---|---|
| `concepts/warm-fur.{webm,mp4,webp}` (12초) | 자체 SVG 렌더러(`tools/concept-clips/`: SVG 프레임 → sharp → FFmpeg)로 직접 그림. 털 없는 몸·털 있는 몸에서 열이 빠져나가는 정도 비교 |
| `concepts/webbed-foot.{webm,mp4,webp}` (10초) | 같은 렌더러. 오리 물갈퀴·발가락만 있는 발·사람 발의 오리발이 물을 미는 모습 |
| `concepts/shell-helmet.{webm,mp4,webp}` (10초) | 같은 렌더러. 거북 등딱지와 안전모가 부딪힘을 막는 모습 |
| `concepts/sort-criteria.{webm,mp4,webp}` (12초) | 같은 렌더러. 생각 질문·관찰 질문으로 나눈 결과 비교(O·X 는 도형으로 그림) |
| `concepts/habitat-life.{webm,mp4,webp}` (12.9초) | 이미 출처가 적힌 `videos/motion/camel.mp4`·`penguin.mp4`·`duck.mp4` 에서 4.3초씩 잘라 FFmpeg 로 이어 붙임(1280×720, 소리 없음). 새로 생성한 장면 없음 |

- 그림 안에 글자·숫자가 없고 소리가 없다. 설명 자막은 앱이 화면 위에 따로 얹는다.
- `.webp` 는 각 영상의 마지막 장면(포스터).
- SVG 4편은 외부 소재·생성형 AI·Remotion 을 쓰지 않았다. sharp(Apache-2.0)와 FFmpeg(LGPL/GPL 빌드, 도구로만 사용·배포물에 포함하지 않음)만 썼다.
- `habitat-life` 는 잘라 쓴 움직임 영상의 출처(위 기록: 오리는 사용자 제공 생성 영상, 낙타·펭귄은 Higgsfield Kling 생성)를 그대로 따른다. AI 생성 관찰 자료다.
- 같은 날 `videos/motion/camel.mp4`·`penguin.mp4` 를 1920×1080 → 1280×720 으로 다시 인코딩했다(길이·파일명 그대로, 소리 없음). 원본 백업은 `D:/iscreammedia_sc34/_scratch/concept-clips-20261021/backup/`.

## 수영 오리발 그림 · 2026-10-21

`adventure/swim-shoe-v2.webp`, `adventure/swim-blade-v2.webp`: 기본 image_gen 도구(OpenAI 이미지 생성)로 만든 투명 배경 그림. 참고 이미지는 이 프로젝트의 `adventure/workshop-atlas.webp`. 프롬프트 원문과 적용 방식은 `docs/SWIM-ARTWORK-20261021.md`. 상업 이용 판단은 위 검토표의 OpenAI 이미지 생성 항목과 같고, 생성 계정·요금제 기록은 없다.

## 자연사 전시관 실내 (2026-10-22)

`scenes/museum-gallery-v2.webp`는 OpenAI 기본 image_gen으로 생성했다. 원본 PNG를 유지하고 기존 sharp로 WebP quality 86 변환했다. 생성 프롬프트와 원본 경로는 `docs/MUSEUM-GALLERY-ASSET-20261022.json`에 기록했다. 전시 표본·인물·글꼴·동물 영상은 기존 자산을 재사용한다. 학습자의 전시 사진은 재생 중인 동물 영상의 프레임이며 외부 서버로 전송하지 않는다.

## 관찰 노트·전시대·설명판 (2026-10-26)
- `assets/museum/observation-notebook.webp`, `museum-placard.webp`, `museum-pedestal.webp` — Higgsfield(gpt_image_2_5)로 생성, 전시대는 배경만 지움. 원본 PNG: `D:\iscreammedia_sc34\_scratch\hf-museum\`.
- `assets/fonts/research-hand-400.woff2` — 나눔손글씨 펜(Nanum Pen Script), SIL OFL 1.1 (`NanumPenScript-OFL.txt`). 4 lifecycle 프로젝트에서 복사.

### 2026-10-26 새 동물 7종 (1·2·4장)

사용자가 내장 이미지 생성 도구(built-in image_gen)로 만들어 전달했다. 화풍 참고 이미지는 `generated/frog.webp`, `adventure/bat.webp`. 프롬프트 원문은 원본 폴더의 `generation-prompts.json`과 `docs/new-animal-prompts.html`에 있다.
투명 PNG의 반투명 가장자리에 남은 붉은·노란 테두리를 프로젝트 스크립트로 주변 불투명 색으로 다시 칠하고(그림 내용은 손대지 않음), 1024px WebP(q80)로 줄였다.

| 원본 (`D:/iscreammedia_sc34/_scratch/new-animals/`) | 정리본 (`_cleaned/`) | 배포본 | 쓰는 곳 |
|---|---|---|---|
| `sparrow.png` 1254px | `sparrow.png` | `adventure/sparrow.webp` 190KB | 1장 박쥐와 참새 관찰 |
| `spider.png` 1254px | `spider.png` | `adventure/spider.webp` 258KB | 1장 거미와 개미 관찰 |
| `ant.png` 1254px | `ant.png` | `adventure/ant.webp` 181KB | 1장 거미와 개미 관찰 |
| `penguin.png` 1254px | `penguin.png` | `adventure/penguin.webp` 142KB | 2장 분류 카드 |
| `ostrich.png` 1254px | `ostrich.png` | `adventure/ostrich.webp` 139KB | 2장 분류 카드 |
| `dolphin.png` 1254px | `dolphin.png` | `adventure/dolphin.webp` 78KB | 2장 분류 카드 |
| `mole.png` 1254px | `mole.png` | `adventure/mole.webp` 174KB | 4장 땅속 친구 찾기 |

### 2026-10-26 생태돔용 가벼운 모델

`models/dome/*.glb` 8종은 위 Meshy 모델(`models/*.glb`)을 `scripts/prepare-dome-models.py`(Blender 5.2, 창 없이)로 삼각형 1만5천 개·텍스처 512px WebP로 줄인 사본이다. 새로 생성한 모델이 아니다. 돔 안에서는 동물이 작게 보여 이 크기로 충분하고, 8종 합계 47.6MB → 5.3MB. 가까이 보는 관찰 화면은 기존 모델을 그대로 쓴다. 나비·바다 물고기·낙타·펭귄 원본 모델은 이제 돔 사본의 원본으로만 저장소에 두고 배포에는 넣지 않는다.

### 2026-11-12 관찰 스캐너용 박쥐·토끼·참새 3D

| 표본 | 변환에 쓴 파일 (assets/models/) | 앱용 파일 (assets/models/) |
|---|---|---|
| 박쥐 | `source/20261112/bat.glb` (사용자가 전달한 `Small_Brown_Bat.glb` 원본) | `scan/bat.glb` |
| 토끼 | `rabbit.glb` | `scan/rabbit.glb` |
| 참새 | `source/20261112/sparrow.glb` | `scan/sparrow.glb` |

`scripts/prepare-scanner-models.py`에서 Blender로 각 표본을 약 5만 6천 삼각형으로 줄였다. 겹치는 꼭짓점을 연결해 표면을 다듬고, 원본 색 텍스처의 몸통 부분에만 주변 색을 부드럽게 섞었다. 털 결, 날개막과 깃털 끝의 형태는 남겼다. 색 텍스처는 박쥐와 토끼 1792px, 참새 1536px이며 요철 텍스처는 768px다. 박쥐의 눈에는 작은 반사광을 색 텍스처에 더했다. 박쥐의 평평한 등과 날개 뒷면에는 원본 GLB의 색을 1536×1024로 다시 투영해 최적화 과정에서 늘어난 날개맥과 털 결을 복원했다. 원본은 표의 경로에 보존했고 생태돔 파일은 변경하지 않았다.

### 2026-11-13 진행 음성과 펭귄 표면 보정

`audio/broadcast/*.mp3` 8개는 ElevenLabs eleven_v4의 Aria 음성으로 생성한 생태 탐방 원고를 오프닝·동물별 설명·클로징으로 나눈 파일이다. 생성 당시 ElevenLabs Starter 유료 요금제를 구독 중이었다(상업 이용 가능, 2026-11-18 사용자 확인). 완성한 원고의 동물 순서에 맞춰 재생한다. `audio/npc-dialogue/mori-welcome.mp3`, `videos/story/intro-light.mp4`, `videos/story/outro.mp4`의 하루·모리 대사는 사용자 선택에 따라 Higgsfield의 ElevenLabs `elevenlabs_v4`로 생성했다. 하루는 Dylan, 모리는 Maeve 프리셋으로 고정했다. 인사 1개와 영상 대사 10개를 같은 캐릭터별 음성으로 편집했으며 원래 영상의 장면 시간에 맞춰 배치했다. 배경 음악은 기존 소스를 사용했다. 생성 ID와 음성 인식 검수 문구는 `docs/npc-dialogue-voice.json`에 있다.

`models/dome/penguin.glb`는 기존 `models/penguin.glb`를 UV 경계를 보존하며 약 2만 삼각형으로 최적화했다. 2048px 색 텍스처와 이어지는 표면 법선을 사용하고, 색 경계가 번지던 밉맵을 끄고 거친 요철 맵을 제외해 깃털 표면을 정리했다. 원본 모델은 보존했다.

### 2026-11-22 인증서 고도화

동물 탐험 소재 테두리와 A4 가로 상장 양식으로 맞췄습니다. 학교·학년·반·번호·이름은 화면에 입력하지 않고 인쇄 또는 PNG 저장 뒤 손으로 적습니다. 학교 밑줄59.4mm, 이름65.3mm, 쓰기 높이11.3mm입니다. 「인증서 인쇄 / PDF 저장」은 인증서만 한 쪽, 「PNG 저장」은2400×1697입니다. 기존 발명 기록은 전시관·탐험 일기에서 확인합니다. 테두리는 Codex 기본 이미지 생성으로 제작했으며 권리 장부 IMG-CERT-02에 기록했습니다. 점수는 변경하지 않았습니다.


## 2026-11-23 인증서 촛농 봉인

사용자가 이번 작업에 직접 제공한 투명 PNG 원본을 알파를 유지한 768px WebP로 변환하여 사용. 원본: 공통 작업 폴더 `_scratch/certificate-wax-20261123/assets/user-wax-seal-reference.png`. 배포본: `assets/ui/certificate-wax-seal-20261123.webp`. 프로젝트별 문구는 별도 텍스트로 합성하며 생성 AI 이미지로 기재하지 않음.

## 오답음 (2026-12-06 교체)

- `sfx/wrong.mp3`: 부드럽게 내려가는 두 음(Bb3 → F3, 두 번째 음이 4반음 처지며 살짝 떨림). 외부 녹음·라이브러리·생성 서비스를 쓰지 않고 코드로 합성했다(스크립트 `tools/synth-wrong.mjs`의 변형 `i`: `node tools/synth-wrong.mjs out.wav i`, 48 kHz WAV → 44.1 kHz 모노 128 kbps MP3). 권리는 프로젝트에 있다.
- 바꾼 까닭: 원래 `sfx/retry.mp3`(Pixabay)가 earshot에서 「success chime」(z 4.2)으로 들렸다. 새 소리는 「wrong answer, try again」 z 3.4, 「success chime」 z 2.1. 원본 `retry.mp3`는 덮어쓰지 않고 남겨 두었고 빌드에는 들어가지 않는다. 자세한 값은 `docs/reviews/AUDIO-FIX-20261206.md`.

## 생태의 물가 이동 동작 · 2026-12-29

토끼, 바다 물고기, 오리, 나비, 개구리, 게의 그림은 GPT 이미지로 생성했다. 동물마다 같은 배율과 기준점에 맞춘 여섯 자세를 투명 WebP 한 줄에 담았다. `relay/motion-*.webp`는 탐방 방송, 생활 길과 이어달리기에서 해당 동물이 이동할 때 쓴다. 이동 거리와 재생 시간은 동작을 관찰하기 위한 연출이다.

## 발명의 공방 · 연못 물길 시험 · 2026-12-29

`videos/motion/swimmer-web.mp4`와 `videos/motion/swimmer.webp`에 쓰인 연못 배경은 GPT 이미지로 생성했다. 수영자와 오리발은 이 활동을 위해 Blender에서 직접 모델링해 발차기와 오리발이 휘는 동작을 렌더링했다. 영상은 발차기를 관찰하기 위한 무음 애니메이션이며 실제 속도나 이동 거리를 측정한 자료가 아니다.
