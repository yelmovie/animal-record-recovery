# 좌측 상단 지도 버튼 (2026-12-11)

- 홈·되돌아가기 뒤에 지도 아이콘 버튼(「마을 지도로 가기」, 기존 `map` 액션)을 붙였다. 시작 화면·지도 화면·인트로/아웃트로 영상에는 없다. 버튼 하나만큼 `--hud-left`를 넓혔다(132→192, 116→170, 152→220px). 코드 커밋 `4b7049b`.
- `npm run check` 통과, `npm test` 346/346(HEAD + 이 변경만 담은 임시 worktree), 빌드 445개 파일.
- `USE_WT=1 deploy.sh 02nav "2 animal" worker-own animal-record-recovery`로 배포. 운영 버전 `4884f11e-a8d2-4239-b235-c62ac39a4e34`, 운영 `build-manifest.json` sha `4b7049b…`·`dirty:false`, `cmp.sh` landing-views.js·presentation.js·layout.css·index.html 모두 MATCH.
- 운영 주소에서 어사이드(음소거)로 1280×720·1024×768·844×390 확인: 지도(지도 버튼 없음)·관찰의 숲 활동·전시관·인증서(교사 미리보기)에서 세 버튼 순서와 겹침 없음, 홈→시작 화면·되돌아가기→지도·지도→지도 이동 정상. 의뢰 화면은 미리보기에서 열리지 않아 확인하지 못했다.
