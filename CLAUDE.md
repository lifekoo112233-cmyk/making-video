# 가족영상 만들기 (making-video)

GitHub Pages로 배포하는 단일 HTML 앱. main에 올리면 바로 반영된다.

- `index.html`: 화면과 영상 그리기 전부. `draw(x, 시간)`은 시간만 주면 같은 그림을 그린다. 미리보기와 저장이 함께 쓴다.
  - `plan()` 시간표, `intro()` 지구본, `shots()` 박자 사진, `outro()` 앨범 마무리, `findBeat()` 박자 찾기, `render()` MP4 저장(WebCodecs)
  - 사진·음악은 IndexedDB `recap-film`, 글·설정은 localStorage `recap-film`. 이름을 바꾸면 사용자의 저장 내용이 사라진다.
- `party.mp3`: 기본 음악 '신나는 곡'. 125박자, 3.84초에 본편 시작, 3.84~34.56초 반복. `tools/party-music.js`가 만든 소리를 ffmpeg로 다듬어 변환했다.
- `sw.js`: 오프라인용. 파일을 추가하면 목록 `F`에도 넣고 `C`의 번호를 올린다.
- 가족사진이나 저작권 있는 노래를 이 저장소(공개)에 올리지 않는다.
