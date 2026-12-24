<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## References

- **GitHub 이슈·PR·wayfinder 작업 시**: `docs/agents/issue-tracker.md` (`gh` CLI 규칙).
- **이슈 triage·라벨링 시**: `docs/agents/triage-labels.md` (5-role 라벨 매핑).
- **코드베이스 탐색·용어·설계 결정 시**: `docs/agents/domain.md` (`docs/GLOSSARY.md`, `docs/adr/`).
- **글·감상평·그림(`<Img>`, `<ImgRow>`) 작성 시**: `README.md` "글 쓰기".

## 콘텐츠 (MDX)

- 글 전용 컴포넌트·`data.ts`·`*.module.css`는 `content/posts/<slug>/`에 함께 두고, 세 번째 글에서 재사용할 때 `src/components/`로 옮긴다.
- `next.config.ts`의 MDX 플러그인은 패키지 이름 문자열과 JSON 옵션으로만 등록한다(Turbopack 제약).
- 본문 MDX dynamic import는 `src/lib/mdx.ts`에만 리터럴 경로로 두고, `posts.ts` 등 목록·RSS 모듈은 메타데이터만 읽는다.
- `draft: true` 초안도 빌드 때 컴파일된다. MDX 문법 오류는 배포 빌드를 멈추고, 초안 폴더의 `"use client"` 코드는 정적 JS에 포함된다.
- MDX 본문에서 코드 밖의 `<글자`(예: `Map<String>`)와 `{`는 백틱으로 감싼다.
- 글 안 컴포넌트·카드·상자의 강조와 구분은 균일한 1px 테두리(`var(--line)`), 배경색(`var(--code)`), 배지로만 표현한다(`border-left` 강조선 금지).

## 확인 방법

- 변경 후 `pnpm typecheck && pnpm build` 통과를 확인한다. 렌더링을 건드리는 리팩터링은 변경 전후 `out/` HTML에서 `<script>`와 `<link>`를 빼고 diff가 없음을 확인한다.
- 라우트를 옮긴 뒤 `pnpm typecheck`가 `.next/types` 때문에 실패하면 `pnpm build`를 먼저 실행한다.
- 같은 워크스페이스에 `next dev`가 이미 떠 있으면 포트를 바꿔도 새로 띄우지 않고 기존 `:3000` 서버를 사용한다.
- 화면·인쇄 확인은 `:3000` 대신 빌드된 `out/`으로 한다. `out/`을 스크래치 폴더로 복사해 `/_next/`·`/portfolio/` 절대 경로를 상대 경로로 바꾼 뒤 headless Chrome의 `--screenshot`·`--print-to-pdf`로 확인한다.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
