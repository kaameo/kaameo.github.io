# kaameo.log

Next.js 정적 내보내기로 만든 개인 블로그입니다. `main` 브랜치에 푸시하면 GitHub Actions가 빌드해서 https://kaameo.github.io 에 배포합니다.

## 로컬에서 보기

```bash
pnpm install
pnpm dev
```

http://localhost:3000 에서 확인합니다. 배포될 결과물(`out/`)을 그대로 보려면 `pnpm build && pnpm start`를 실행합니다.

## 글 쓰기

`content/posts/글-주소.mdx` 파일을 만듭니다. 파일 이름이 주소가 됩니다 (`/posts/글-주소/`). Digest(`content/digests/`), 감상평(`content/books/`), Portfolio 사례(`content/portfolio/`)도 같은 `.mdx`입니다.

```bash
pnpm new:post 글-주소 "글 제목"      # Post 초안 생성
pnpm new:book 책-주소 "책 제목"      # Book(감상평) 초안 생성 (표지: public/books/책-주소.jpg)
pnpm new:digest 주소 "제목"          # Digest 초안 생성
pnpm upload:audio <파일> [슬러그]    # Digest 오디오를 Cloudflare R2에 업로드
```

```mdx
---
title: 글 제목
date: 2026-10-11
summary: 목록에 보일 한두 문장 요약
tags: [react, nextjs]
draft: false
---

본문은 마크다운으로 씁니다. `## 소제목`에는 링크 복사 아이콘이 붙고,
언어를 적은 코드 블록(```ts)에는 색 구분과 복사 버튼이 붙습니다.
```

- `date`는 쓰기 시작한 날이 아니라 공개한 날입니다. `draft`를 `false`로 바꿀 때 `date`도 공개일로 바꿉니다(Post·Digest·Book 공통).
- `draft: true`는 배포 결과에 들어가지 않지만 빌드 때 컴파일되므로, MDX 문법이 틀리면 배포 빌드가 멈춥니다. Post와 Digest는 `pnpm dev`에서 주소로 바로 열어 미리 볼 수 있습니다.
- 코드 밖에서 글자 바로 앞에 붙은 `<`(예: `Map<String>`)와 `{`는 JSX로 읽히므로 백틱으로 감싸거나 `\<`, `\{`로 씁니다.
- 댓글(giscus)은 `pathname` 기준으로 연결되므로 공개 후 파일 이름을 바꾸면 기존 댓글과 연결이 끊깁니다.

### 그림 넣기

사진·캡처 같은 이미지 파일은 `public/posts/글-주소/`에 두고 넣습니다. 캡션이 필요 없으면 기본 마크다운(`![설명](/posts/글-주소/파일.png)`)으로 쓰고, 캡션·크기 조절·나란히 배치가 필요하면 전역 등록된 `<Img>`와 `<ImgRow>`를 import 없이 바로 씁니다. 이미지와 캡션은 모두 가운데 정렬됩니다.

- `<Img src="..." alt="..." caption="..." narrow />` — 단일 이미지. `narrow`를 붙이면 최대 폭이 600px로 줄어듭니다.
- `<ImgRow tall caption={...}>` — 두 장 이상 나란히 배치. `tall`을 붙이면 최대 높이가 360px에서 640px로 커지고, 공통 캡션(링크 포함 가능)이나 각 `<Img>`의 개별 캡션을 달 수 있습니다.

```mdx
<Img src="/posts/글-주소/a.png" alt="설명" caption="캡션" />

<ImgRow tall>
  <Img src="/posts/글-주소/a.png" alt="설명 1" caption="캡션 1" />
  <Img src="/posts/글-주소/b.png" alt="설명 2" caption="캡션 2" />
</ImgRow>
```

그래프·배치도처럼 그 글에서만 쓰는 컴포넌트가 필요하면 `content/posts/글-주소/` 폴더를 만들어 본문을 `index.mdx`에 두고, 컴포넌트·`data.ts`·`*.module.css`를 함께 둡니다. 틀은 `src/components/Figure.tsx`로 감싸면 다른 그림과 모양이 맞습니다.

## 내용 바꾸기

| 바꿀 것 | 파일 |
| --- | --- |
| 블로그 이름, 소개, GitHub 주소, 이메일, giscus | `src/lib/site.ts` |
| 홈 Hero 메타 블록, 만드는 것들 | `src/app/page.tsx` |
| Resume | `src/data/resume.ts` |
| Portfolio 프로젝트 개요와 순서 | `src/data/projects.ts` |
| Portfolio 사례(Case) | `content/portfolio/*.mdx` |
| 사례 본문 이미지 | `public/portfolio/` |

Portfolio 요약과 모든 사례를 PDF 한 벌로 받으려면 인쇄 전용 페이지 `/portfolio/print/`에서 인쇄합니다.
