// Settings wording in one place (iscream-settings common layout). Screen code only renders it.
// APP_VERSION must match package.json "version" — tests/settings.test.mjs checks it.
export const APP_NAME='동물기록 복구작전';
export const APP_VERSION='0.5.0';
// Teacher tool: one on/off switch (no code). Opens every stage for class demos only;
// the unlock is not saved (dropped on reload) and never writes learning records.

export const SETTINGS_TEXT={
  replayIntro:'이 탐험을 하는 이유 다시 보기',
  replayOutro:'엔딩 다시 보기',
  certificate:'나의 탐험 기록 보기',
  lockedAfterFinish:'다섯 장소를 모두 되찾으면 볼 수 있어요.',
  about:[
    ['탐험 목적','사라진 동물 기록을 되찾으며 관찰하고, 분류하고, 근거를 찾고, 발명하는 힘을 연습해요.'],
    ['미션 보상','다섯 장소의 기록을 되찾고 탐사 도구를 모아 나의 전시관을 다시 열어요.'],
    ['남는 배움','직접 찍은 관찰 사진과 주민에게 보낸 답장, 내가 그린 발명과 소개가 기록으로 남아요.'],
  ],
  credit:'기획·제작: 옐샘 & ⓒ 아이스크림미디어',
  student:[
    '지도에서 장소를 누르면 하루와 모리가 그곳으로 걸어가요. 장소에 들어가 탐색 활동을 하고 주민의 부탁을 해결해요.',
    '표본을 돌려 특징을 살펴보고, 카드를 눌러 옮기거나 끌어서 분류해요.',
    '생태의 물가에서는 동물 영상을 재생하고 마음에 드는 순간을 사진으로 찍어요. 돔의 건조한 곳에서는 낙타, 추운 곳에서는 펭귄도 더 살펴볼 수 있어요.',
    '발명의 공방에서는 내 수영 신발을 연못 물길에서 헤엄쳐 보고, 나만의 발명을 그려 전시관에 보내요.',
    '마친 활동과 탐험 기록은 이 기기의 브라우저에 자동으로 저장돼요.',
    '다섯 장소를 되찾으면 인증서를 인쇄하거나 PNG로 저장할 수 있어요. 학교·반·번호·이름은 출력한 뒤 손으로 적어요.',
    '그림과 영상은 학습용으로 만든 장면이에요. 실제 동물 사진이나 영상과 함께 비교해 보면 더 정확해요.',
  ],
  // The teacher guide opens straight on the standards and tools (intro paragraphs removed at the teacher's request, 2026-10-26).
  teacher:['★ 표시는 학생이 처음 고른 답이 맞은 문항이에요. 다시 골라 맞힌 문항도 완료로 인정되고, 보기 순서는 섞여서 나와요.'],
  standards:[
    ['4과02-01','여러 가지 동물을 관찰하여 특징에 따라 동물을 분류할 수 있다.'],
    ['4과02-02','다양한 환경에 서식하는 동물을 조사하여 동물의 생김새와 생활 방식이 환경과 관련되어 있음을 설명할 수 있다.'],
    ['4과02-03','동물의 특징을 이용하여 일상생활에서 활용할 수 있는 생활용품을 설계하여 협력적으로 소통할 수 있다.'],
  ],
  teacherTools:'원하는 장소를 수업에서 바로 살펴볼 수 있어요.',
  teacherToolsNote:'미리보기를 끝내거나 새로고침하면 원래 학생 기록으로 돌아와요.',
  teacherUnlock:'전체 단계 해금',
  teacherUnlockNote:'교사용 미리보기 · 학생 기록에 반영되지 않아요.',
  notices:[
    '캐릭터·배경·장식 그림은 프로젝트 자체 AI 생성 이미지입니다. 탐험 인증서 테두리는 Codex 기본 이미지 생성 도구로 제작했습니다.',
    '동물 그림·3D 모형·움직임 영상은 실제 촬영이 아닌 학습용 재현 자료입니다. 생김새의 세부와 움직임 속도는 사실 근거로 쓰지 말고 실제 자료와 함께 비교해 주십시오.',
    '발명 시험은 특징을 설명하는 단순한 모형이며, 물리 성능이나 실제 안전성을 측정하지 않습니다.',
    '배경 음악 2곡은 프로젝트 자체 AI 생성 음원입니다.',
    '하루·모리 대사와 생태 탐방 방송에는 AI 생성 음성을 사용했습니다.',
    '효과음은 Pixabay Content License와 CC0(freesound·Kenney 공개 자료)에 따라 사용·가공했습니다.',
    '아래 자료 출처에서 제작 도구와 외부 자료의 이용 조건을 확인할 수 있습니다.',
  ],
  sourcesNote:'미션 화면에는 출처를 표시하지 않고 이곳에 모아 두었습니다.',
  sources:[
    ['그림·영상·3D 모형',[
      '캐릭터·마을·장면 그림 · ChatGPT 이미지 생성, Higgsfield(GPT Image 2.5) · 프로젝트 자체 생성',
      '동물 3D 모형 · Meshy · 프로젝트 자체 생성',
      '낙타·펭귄·인트로·아웃트로 영상 · Higgsfield(Kling 3.0) · 프로젝트 자체 생성',
      '그 밖의 동물 움직임 영상 6종 · 프로젝트 제공 AI 생성 영상',
      '개념 영상 5종 · 자체 SVG 렌더러 + FFmpeg · 프로젝트 자체 제작',
    ]],
    ['배경 음악',[
      'Curious Little Step · Suno · 프로젝트 자체 생성',
      'Laid-Back Groove(아웃트로) · Suno · 프로젝트 자체 생성',
    ]],
    ['음성',[
      '하루·모리 대사 · Higgsfield의 ElevenLabs v4 · 프로젝트 자체 생성',
      '생태 탐방 방송 · ElevenLabs v4 · 프로젝트 자체 생성',
      '주민 대화·편지·부탁 안내·복구 안내·개념 설명 · ElevenLabs v4 · 프로젝트 자체 생성',
      '지도 악당 대사 · ElevenLabs · 프로젝트 자체 생성',
    ]],
    ['효과음 (Pixabay)',[
      '버튼 · Universfield · Pixabay Content License',
      '활동 완료 · cartoon_music · Pixabay Content License',
      '다시 살펴보기 · cartoon_music · Pixabay Content License',
      '별 도착 · Liecio · Pixabay Content License',
      '복구 도장 · freesound_community · Pixabay Content License',
      '장소 복구 팡파르 · Universfield · Pixabay Content License',
      '주민 말 걸기 · driken5482 · Pixabay Content License',
      '발걸음 · joentnt · Pixabay Content License',
      '문 열기 · soundreality · Pixabay Content License',
      '책장 넘김 · creatorshome · Pixabay Content License',
    ]],
    ['효과음 (CC0)',[
      '지도 전투 효과음 8종 · freesound · CC0',
      '성취 카드·잠금 해제 효과음 8종 · freesound·Kenney · CC0',
    ]],
    ['글꼴·프로그램',[
      '나눔스퀘어 네오 · NAVER · SIL Open Font License 1.1',
      'three.js · three.js authors · MIT License',
    ]],
  ],
  copyright:'기획·제작: 옐샘 & ⓒ 아이스크림미디어',
  ownWorks:'앱 화면 캡처·자체 제작 일러스트·자체 제작 음원은 무단 복제·재배포·전용·상업적 이용을 금지합니다.',
  externalWorks:'외부 공개 효과음·폰트·프로그램의 저작권은 각 원저작자에게 있으며, 각 자료의 공개 라이선스와 이용 조건을 따릅니다.',
  contentSource:'교육 내용 구성 참고: 교육부(moe.go.kr), 국가교육과정정보센터(ncic.re.kr).',
  reset:'탐험 기록 초기화',
};
