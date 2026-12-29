# MUSIC6 — Official Website

뮤직6(MUSIC6) 공식 홈페이지 정적 사이트입니다. 빌드 도구 없이 HTML · CSS · JS · 이미지로만 구성되어 무료 정적 호스팅(예: GitHub Pages)에 그대로 올릴 수 있습니다.

## 구성

```
music6_site/
├── index.html               # 단일 페이지 (헤더 · 히어로 · COMPANY · BUSINESS AREAS · PROCESS · PARTNERSHIP · OFFICIAL CHANNELS · 푸터)
├── assets/
│   ├── css/style.css        # 전체 스타일 (매트 블랙 모노크롬 · 반응형 · 모션 · 모바일 하단 고정 바)
│   ├── js/main.js           # 헤더 스크롤 · 모바일 드로어 · 스크롤 등장 · 스크롤 스파이
│   └── img/                 # 자체 제작 연출 이미지 · 시그니처 M6 로고(SVG/PNG) · OG 이미지 · 파비콘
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

- GitHub Pages(저장소 `music6`, `main` 브랜치)에 푸시하면 자동 배포됩니다: https://insun1024-cloud.github.io/music6/
- 외부 의존성은 Google Fonts(Inter · Noto Sans KR)뿐이며, 로드가 지연되어도 시스템 산세리프 폰트로 자연스럽게 대체됩니다.
- 디자인 톤: 순수 매트 블랙(#050505) · 차콜(#111111) · 화이트(#f5f5f5) · 실버(#8c8c8c)의 무채색 모노크롬 에디토리얼.
- 로고: `blog.naver.com/music-6` 시그니처 M+6 모노그램을 뮤직6 메인 로고 4000×4000 원본에서 벡터 추적한 모노톤 SVG — 화이트(#f5f5f5) + 실버(#b8b8b8) 2톤, 배경 투명. 헤더·푸터·디지털 명함·파비콘·OG 이미지에 공통 사용.
- 배경음악·동영상·외부 추적 스크립트는 넣지 않았습니다.

## 공식 채널

- 카카오톡 1:1 오픈채팅: https://open.kakao.com/o/s4uglyXi
- 이메일: music6ent@gmail.com
- 공식 블로그: https://blog.naver.com/music-6
