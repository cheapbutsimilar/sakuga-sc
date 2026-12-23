# SAKUGA-SC.

게임 애니메이션의 인상적인 컷(사쿠가)을 기법과 카메라 움직임으로 찾아보는 정적 웹 아카이브입니다. 원신, 붕괴: 스타레일, 명조, 젠레스 존 제로, 명일방주: 엔드필드 등 9개 게임의 컷 6,784개를 게임·기법 태그·검색어로 걸러 벽면(Wall) 형태로 재생합니다.

빌드 도구나 백엔드 없이 정적 파일만으로 동작합니다.

## 구성

| 파일 | 역할 |
| --- | --- |
| `index.html` | 페이지 셸 |
| `wall.js` · `browse.js` · `previews.js` · `icons.js` | 컷 목록 렌더링, 필터·검색, 지연 미리보기 재생, 아이콘 |
| `style.css` · `responsive.css` · `wall.css` | 스타일 |
| `cuts.json` | 9개 게임 컷 6,784개의 메타데이터(게임, 기법 태그, YouTube 원본 URL·채널·제목, 시작/종료 시각, 루프·포스터 경로) |
| `media-config.json` | 컷 루프(`loops/*.mp4`)와 포스터(`posters/*.jpg`)를 제공하는 미디어 서버 주소 |
| `fonts/` | Inter, IBM Plex Mono (SIL OFL 1.1, 라이선스 원문 포함) |

실제 루프 영상과 포스터 이미지는 이 저장소에 포함되지 않고 `media-config.json`의 미디어 서버에서 불러옵니다.

## 로컬에서 보기

저장소 루트에서 정적 서버를 띄우고 브라우저로 엽니다.

```bash
python -m http.server 8000
```

## License

이 사이트의 소스 코드는 [MIT License](LICENSE)로 제공됩니다.

`cuts.json`의 게임 컷 클립·포스터와 YouTube 메타데이터(영상 제목, 채널명, 원본 URL 등)는 각 게임사·원본 업로더 등 해당 권리자의 소유이며, MIT 라이선스가 적용되지 않습니다.

`fonts/`의 Inter와 IBM Plex Mono는 SIL Open Font License 1.1로 배포되며, 원문은 `fonts/inter-OFL.txt`와 `fonts/ibmplexmono-OFL.txt`에 있습니다.
