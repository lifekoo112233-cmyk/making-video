# 가족영상 만들기 (making-video)

GitHub Pages로 배포하는 단일 HTML 앱. main에 올리면 바로 반영된다.

- `index.html`: 화면과 영상 그리기 전부. `draw(x, 시간)`은 시간만 주면 같은 그림을 그린다. 미리보기와 저장이 함께 쓴다.
  - `plan()` 시간표, `intro()` 지구본, `body()` 지구본 본편(`trans()` 넘어가는 효과, `prints()` 날아오는 사진), `outro()` 앨범 마무리(공통), `album()` 사진 칸 채우기, `post()` SNS 사진틀, `caption()` 자막, `findBeat()` 박자 찾기, `render()` MP4 저장(WebCodecs)
  - 사진·동영상·음악 파일은 IndexedDB `recap-film`(처음 한 번만 저장), 글·설정·자막은 localStorage `recap-film`, 순서와 장면별 설정은 localStorage `recap-film-meta`(`MF` 순서의 배열, 항목은 뒤에만 더한다). 이름을 바꾸면 사용자의 저장 내용이 사라진다.
- 스타일은 라디오 `sty`와 `PAIR`(어울리는 배경색, 음악, 글씨체, 힘)로 정한다. 그리기는 `DRAW[스타일]=[첫 장면, 본편, 마무리(없으면 outro)]`. 스타일을 더할 때는 `DRAW`, `PAIR`, `AUTO`, `TRL`(고를 수 있는 효과), `wants()`(필요한 사진), `thumbs()`, 스타일 고르기 화면을 함께 고친다. 여러 장이 한 쪽에 모이는 스타일은 `paged()`에 넣는다.
- 자막과 스티커는 `CAP` 배열 {k 1이면 스티커, m 움직임, t 내용, s 시작초, e 끝초, x·y 위치 0~1, z 크기, c 색, l 모양(`LKS`, 옛 자막은 b 1이면 상자)}. localStorage의 `cap`에 저장된다.
- 음악 정보는 `SONG` {한 박, 본편 시작, 반복 끝}. `fresh.mp3`(산뜻), `groove.mp3`(트렌디), `calm.mp3`(잔잔), `rush.mp3`(질주)는 `tools/songs.js`로 만든다.
- `party.mp3`: 기본 음악 '신나는 곡'. 125박자, 3.84초에 본편 시작, 3.84~34.56초 반복. `tools/party-music.js`가 만든 소리를 ffmpeg로 다듬어 변환했다.
- `sw.js`: 오프라인용. 파일을 추가하면 목록 `F`에도 넣고 `C`의 번호를 올린다.
- 가족사진이나 저작권 있는 노래를 이 저장소(공개)에 올리지 않는다.
- 갤러리 공유로 사진 받기: `manifest.webmanifest`의 `share_target` → `sw.js`가 캐시 `family-share`에 저장 → `takeShared()`가 읽고 지운다. 설치된 앱에서만 된다.
- 시간표: `TL.items` [{p 사진, at 시작, d 길이}]. 장면별 설정은 p.d(기본의 몇 배), p.tr(효과), p.fl(색감), p.ov(화면 효과), 동영상은 p.vid, va, vz, snd.
- 효과 목록은 `TRS`(넘어가기), `FLS`(색감), `OVS`(화면 효과), `MOT`(글자 움직임), `LKS`(글자 모양, `plate()` 뒤판과 `coats()` 글자 칠), `PRE`(추천 자막), 자동 순서는 `AUTO`. 영상의 힘은 `pow()`와 `camera()`, `flashAt()`.
- 동영상은 미리보기에서 `syncLive()`로 재생하고, 저장할 때는 `ready_()`가 한 장면씩 옮겨 가며 그린다.
- 직접 편집 화면은 body의 `edit` 클래스로 켠다. 고치기 전에 `mark()`를 불러야 되돌리기가 된다.
- 혼합형(`sty`=`mix`): 사진마다 `p.st`에 스타일을 적고, 비어 있으면 앞 사진을 따른다. 같은 스타일이 이어지면 한 구간이 되어 `TL.segs` [{sty, k 첫 사진, n 장수, at, end, tl 구간 시간표}]가 된다. 시간표는 `lay()`가 구간마다 만들고, 그릴 때는 `inSeg(시간, 함수)`가 `TL`과 `seg`를 그 구간 것으로 바꿔 준다. 구간이 바뀌는 순간은 `seam()`, 자동 섞기는 `autoMix()`, 구성 화면은 `mixUI()`와 `paintSt()`. 스타일을 더할 때는 `SN`(이름), `SC`(띠 색)도 고친다. 사진 순서를 바꾸는 코드에서는 `p.st`가 섞이지 않게 `fixSt()`를 먼저 부른다.
- 사진 위치: p.fx·p.fy(0~1), p.z(크기, 1이면 꽉 채움, 1보다 작으면 남는 곳은 흐린 배경), p.fit(화면 맞춤 스타일에서 전체 보이기). 사진은 반드시 `framed()`(화면 맞춤)나 `fill()`(칸 채우기)로 그린다. 두 함수가 `note()`로 놓인 자리를 적어 `HIT`에 남기고, 직접 편집의 미리보기에서 끌기·두 손가락·휠이 그것을 쓴다(`hitAt()`, `dragBy()`, `zoomTo()`, 노란 테두리는 `outline()`). '위치' 창은 `slotOf()`로 실제 칸 모양을 구해 보여 준다.
- 스페이스는 재생과 멈춤(`spc()`), 글 쓰는 칸과 창에서는 쓰지 않는다.
