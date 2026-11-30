# AINCRAD RAID (1~100층 모바일 3D 협동 보스 레이드)

GitHub Pages에 바로 올려 스마트폰 브라우저에서 실행할 수 있도록 모듈화된 프로젝트입니다.

## 폴더 구조
- `index.html`: 메인 화면 및 모바일 터치 조이스틱 / 스킬 HUD
- `style.css`: SAO 감성 다크 사이버 RPG 스타일 및 반응형 UI
- `js/data.js`: 직업(한손검·이도류·성기사·마도사), 무기/방어구 티어, 1~5층 보스 데이터
- `js/models.js`: Three.js 기반 직업별 3D 영웅 및 1~5층 전용 보스·토템 모델링
- `js/main.js`: 전투 루프, 협동 기믹(무력화·토템 파괴·쉐어 장판·부활), 대장간 강화, 멀티플레이 동기화
- `assets/boss1.svg ~ boss5.svg`: 1~5층 보스 전용 일러스트 포트레이트

## GitHub Pages 배포 방법
1. 압축 해제 후 모든 파일과 폴더(`index.html`, `style.css`, `js/`, `assets/`)를 GitHub 저장소 루트에 업로드합니다.
2. 저장소 **Settings → Pages** 메뉴에서 Branch를 `main` (`/root`)으로 설정하고 **Save**를 누릅니다.
3. 생성된 `https://아이디.github.io/저장소명/` 주소로 모바일에서 접속해 플레이합니다.
