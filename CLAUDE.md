# 가족영상 만들기 (making-video)

GitHub Pages로 배포하는 단일 HTML 앱. main에 올리면 바로 반영된다.

- `index.html`: 화면과 영상 그리기 전부. `draw(x, 시간)`은 시간만 주면 같은 그림을 그린다. 미리보기와 저장이 함께 쓴다.
  - `plan()` 시간표, `intro()` 지구본, `shots()` 박자 사진, `outro()` 앨범 마무리(공통), `album()` 사진 칸 채우기, `post()` SNS 사진틀, `caption()` 자막, `findBeat()` 박자 찾기, `render()` MP4 저장(WebCodecs)
  - 사진·음악은 IndexedDB `recap-film`, 글·설정은 localStorage `recap-film`. 이름을 바꾸면 사용자의 저장 내용이 사라진다.
- 스타일은 라디오 `sty`(globe/grid/post)와 `PAIR`(어울리는 배경색·음악)로 정한다. 스타일을 더할 때는 `draw()`, `plan()`, `wants()`, `thumbs()`, 스타일 고르기 화면을 함께 고친다.
- 자막은 `CAP` 배열 {t 내용, s 시작초, e 끝초, x·y 위치 0~1, z 크기, c 색, b 상자}. localStorage의 `cap`에 저장된다.
- 음악 정보는 `SONG` {한 박, 본편 시작, 반복 끝}. `fresh.mp3`(산뜻), `groove.mp3`(트렌디), `calm.mp3`(잔잔)는 `tools/songs.js`로 만든다.
- `party.mp3`: 기본 음악 '신나는 곡'. 125박자, 3.84초에 본편 시작, 3.84~34.56초 반복. `tools/party-music.js`가 만든 소리를 ffmpeg로 다듬어 변환했다.
- `sw.js`: 오프라인용. 파일을 추가하면 목록 `F`에도 넣고 `C`의 번호를 올린다.
- 가족사진이나 저작권 있는 노래를 이 저장소(공개)에 올리지 않는다.
- 갤러리 공유로 사진 받기: `manifest.webmanifest`의 `share_target` → `sw.js`가 캐시 `family-share`에 저장 → `takeShared()`가 읽고 지운다. 설치된 앱에서만 된다.
