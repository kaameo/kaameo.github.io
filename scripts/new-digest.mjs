// 새 Digest 뼈대를 만든다: pnpm new:digest <주소> [제목]
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const [slugArg, ...titleWords] = process.argv.slice(2);

if (!slugArg) {
  console.error('사용법: pnpm new:digest <주소> ["제목"]');
  process.exit(1);
}

const slug = slugArg.replace(/\.mdx?$/, "");
if (/[\s/\\]/.test(slug)) {
  console.error("주소에는 공백이나 슬래시를 쓸 수 없습니다. 하이픈(-)으로 이어 주세요.");
  process.exit(1);
}

const dir = fileURLToPath(new URL("../content/digests", import.meta.url));
mkdirSync(dir, { recursive: true });

const file = fileURLToPath(new URL(`../content/digests/${slug}.mdx`, import.meta.url));
if (existsSync(file)) {
  console.error(`이미 있는 Digest입니다: content/digests/${slug}.mdx`);
  process.exit(1);
}

const now = new Date();
const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
  .map((n) => String(n).padStart(2, "0"))
  .join("-");

const title = JSON.stringify(titleWords.join(" ") || slug);

writeFileSync(
  file,
  `---
title: ${title}
date: "${date}" # 공개하는 날로 바꾸기
summary: ""
tags: []
sources:
  - title: ""
    url: ""
audio: "" # Cloudflare R2 공개 URL (선택)
audioTitle: "NotebookLM 오디오 브리핑"
draft: true
---

## 내 생각

## 핵심 요약

`,
);

console.log(`만들었습니다: content/digests/${slug}.mdx`);
console.log("다 쓰면 draft: true 줄을 지우거나 false로 바꿔야 사이트에 나옵니다. 이때 date도 공개하는 날로 바꿔 주세요.");
