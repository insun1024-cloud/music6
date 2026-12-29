# MUSIC6 — Official Website

뮤직6(MUSIC6) 공식 홈페이지 정적 사이트입니다. 빌드 도구 없이 HTML · CSS · JS · 이미지로만 구성되어 무료 정적 호스팅(예: GitHub Pages)에 그대로 올릴 수 있습니다.

## 구성

```
music6_site/
├── index.html               # 단일 페이지 (헤더 · 히어로 · COMPANY · BUSINESS AREAS · PROCESS · PARTNERSHIP · OFFICIAL CHANNELS · 푸터)
├── assets/
│   ├── css/style.css        # 전체 스타일 (딥 네이비 × 아이보리 × 매트 골드 헤어라인 · 반응형 · 모션 · 모바일 하단 고정 바)
│   ├── js/main.js           # 헤더 스크롤 · 모바일 드로어 · 스크롤 등장 · 스크롤 스파이
│   └── img/                 # 자체 제작 연출 이미지 · 시그니처 M6 브랜드 로고(순수 SVG) · OG 이미지 · 파비콘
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
- 디자인 톤: 블로그(`blog.naver.com/music-6`)와 이어지는 **딥 네이비**(#080f1d ~ #081221), 카드 표면(#0c172a ~ #101f36), **아이보리 화이트**(#f4f1ea), 뮤트 실버(#9aa6b8), **매트 샴페인 골드**(#c9a96e) 1px 헤어라인·인덱스·`6` 포인트의 고급 에디토리얼. (v4)
- 로고: `blog.naver.com/music-6` 시그니처 M+6 모노그램을 뮤직6 메인 로고 4000×4000 원본에서 벡터 추적한 **순수 SVG 벡터** — `M` + `MUSIC`은 아이보리(#f4f1ea), `6`은 매트 샴페인 골드(#c9a96e). `m6-mark-brand.svg`(모노그램) · `m6-logo-brand.svg`(락업)를 헤더·히어로·디지털 명함·푸터·파비콘·OG 이미지에 공통 사용.
- 배경음악·동영상·외부 추적 스크립트는 넣지 않았습니다.

## 공식 채널

- 카카오톡 1:1 오픈채팅: https://open.kakao.com/o/s4uglyXi
- 이메일: music6ent@gmail.com
- 공식 블로그: https://blog.naver.com/music-6
