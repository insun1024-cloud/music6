# MUSIC6 — Official Website

뮤직6(MUSIC6) 공식 홈페이지 정적 사이트입니다. 빌드 도구 없이 HTML · CSS · JS · 이미지로만 구성되어 무료 정적 호스팅(예: GitHub Pages)에 그대로 올릴 수 있습니다.

## 구성

```
music6_site/
├── index.html               # 단일 페이지 (헤더 · 히어로 · 강점 · 소개 · 섭외 분야 · 장르 · 절차 · 제휴 · FAQ · 문의 · 푸터)
├── assets/
│   ├── css/style.css        # 전체 스타일 (반응형 · 모션 · 모바일 하단 고정 바)
│   ├── js/main.js           # 헤더 스크롤 · 모바일 드로어 · 스크롤 등장 · 스크롤 스파이 · 장르 탭 · FAQ 아코디언
│   └── img/                 # 자체 제작 연출 이미지 · OG 이미지 · 파비콘
├── robots.txt
├── .nojekyll
├── IMAGE_CREDITS.md         # 사용 이미지 출처표
└── README.md
```

## 로컬 미리보기

```bash
python3 -m http.server 8000
# http://127.0.0.1:8000/
```

## 배포 메모

- GitHub 저장소를 만들고 `origin`을 연결한 뒤 첫 푸시하면 GitHub Pages 등 정적 호스팅에 바로 배포할 수 있습니다.
- 도메인이 확정되면 `index.html`의 `og:image`, `twitter:image`를 절대 URL로 바꾸고 `og:url`을 추가해 주세요. (현재는 상대 경로)
- 외부 의존성은 Google Fonts(Noto Serif KR · Noto Sans KR · Cormorant Garamond)뿐이며, 로드가 지연되어도 시스템 한글 폰트로 자연스럽게 대체됩니다.
- 배경음악·동영상·외부 추적 스크립트는 넣지 않았습니다.

## 섭외 채널

- 카카오톡 1:1 오픈채팅: https://open.kakao.com/o/s4uglyXi
- 이메일: music6ent@gmail.com
- 공식 블로그: https://blog.naver.com/music-6
