import { site } from "./site";

// 한 줄 마크다운(링크·강조·코드·인라인 HTML)에서 기호를 떼고 평문 한 줄로 만든다.
export function stripInlineMarkdown(text: string): string {
  return text
    .replace(/<\/?[a-z][^>]*>/gi, "")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// 제목·이미지·표·import 줄·컴포넌트(<Figure ... />)를 건너뛴 첫 블록을 평문 한 줄로 만든다.
// 개조식 목록이 첫 블록이면 목록 기호를 떼고 이어 붙인다.
export function firstParagraph(markdown: string): string {
  const block = markdown
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .find((b) => b && !/^(#|!\[|\||import |export |<|---)/.test(b));
  return stripInlineMarkdown((block ?? "").replace(/^- /gm, ""));
}

// 검색 결과·OG 설명용으로 문장이 어색하게 잘리지 않게 길이를 맞춘다.
export function truncate(text: string, maxLength: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  const sliced = clean.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced).trimEnd()}…`;
}

// 본문 이미지(![alt](/path)와 <Img src="/path" />)에서 중복 없는 로컬 이미지 경로를 순서대로 추출한다.
export function extractMarkdownImages(markdown: string): string[] {
  const seen = new Set<string>();
  const images: string[] = [];
  for (const match of markdown.matchAll(/!\[[^\]]*\]\((\/[^)\s]+)\)|<Img\b[^>]*\bsrc="(\/[^"]+)"/g)) {
    const src = match[1] ?? match[2];
    if (src && !seen.has(src)) {
      seen.add(src);
      images.push(src);
    }
  }
  return images;
}

// 한국어 기준 분당 약 500자로 읽는 시간을 어림한다. 코드 블록, import 줄, 스스로 닫는 컴포넌트(<Chart ... />, 여러 줄이어도)는 뺀다.
export function readingMinutes(content: string): number {
  const text = content
    .replace(/```[\s\S]*?```/g, "")
    .replace(/^import .*$/gm, "")
    .replace(/^<[A-Z][^>]*\/>[ \t]*$/gm, "")
    .replace(/\s+/g, "");
  return Math.max(1, Math.round(text.length / 500));
}

// JSON-LD wordCount용 어절 수. 코드 블록·import·JSX 컴포넌트 태그는 제외한다.
export function countWords(markdown: string): number {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^import .*$/gm, "")
    .replace(/^export .*$/gm, "")
    .replace(/^<ImgRow\b[^\n>]*>[ \t]*$/gm, "")
    .replace(/^<ImgRow\b[\s\S]*?^>[ \t]*$/gm, "")
    .replace(/^<\/ImgRow>[ \t]*$/gm, "")
    .replace(/^[ \t]*<[A-Z][^>]*\/>[ \t]*$/gm, "")
    .replace(/<\/?[a-z][^>]*>/gi, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*`_|~-]/g, " ")
    .trim();
  return plain ? plain.split(/\s+/).length : 0;
}

// MDX 본문을 AI 검색·LLM 에이전트가 읽기 좋은 순수 마크다운으로 정리한다.
// import/export와 커스텀 JSX 컴포넌트는 빼고, <Img>는 마크다운 이미지로, 내부 상대 경로는 절대 URL로 바꾼다.
export function cleanMdxForLlm(markdown: string): string {
  return markdown
    .replace(/^import .*$/gm, "")
    .replace(/^export .*$/gm, "")
    .replace(/^[ \t]*<Img\b([^>]*)\/>/gm, (_, attrs: string) => {
      const src = attrs.match(/\bsrc="([^"]+)"/)?.[1] ?? "";
      const alt = attrs.match(/\balt="([^"]*)"/)?.[1] ?? attrs.match(/\balt='([^']*)'/)?.[1] ?? "";
      const caption = attrs.match(/\bcaption="([^"]*)"/)?.[1] ?? attrs.match(/\bcaption='([^']*)'/)?.[1];
      return caption ? `![${alt}](${src})\n\n*${caption}*\n` : `![${alt}](${src})`;
    })
    .replace(/^<ImgRow\b[^\n>]*>[ \t]*$/gm, "")
    .replace(/^<ImgRow\b[\s\S]*?^>[ \t]*$/gm, "")
    .replace(/^<\/ImgRow>[ \t]*$/gm, "")
    .replace(/^<[A-Z][\s\S]*?\/>[ \t]*$/gm, "")
    .replace(/<small>([\s\S]*?)<\/small>/gi, "*$1*")
    .replace(/<strong>([\s\S]*?)<\/strong>/gi, "**$1**")
    .replace(/<em>([\s\S]*?)<\/em>/gi, "*$1*")
    .replace(/<div[^>]*>\s*([\s\S]*?)\s*<\/div>/gi, "$1")
    .replace(/\]\((\/[^)\s]+)\)/g, `](${site.url}$1)`)
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
