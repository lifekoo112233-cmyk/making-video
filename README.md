# 가족영상 만들기

사진과 짧은 동영상을 고르면 음악 박자에 맞춰 넘어가는 영상(MP4)을 만들어 주는 웹앱입니다. 자동으로 만들거나 시간표에서 직접 편집할 수 있습니다.
주소: https://lifekoo112233-cmyk.github.io/making-video/

- 사진과 음악은 쓰는 사람의 기기 안에서만 처리되고 어디에도 올라가지 않습니다.
- 기본 음악은 이 앱을 위해 코드로 새로 만든 곡입니다. (`tools/party-music.js`, `tools/songs.js`)
- 영상 파일 만들기에 [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) 5.2.2 (MIT)를 씁니다.
