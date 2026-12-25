import { resume, type Entry, type ResumeEntry } from "@/data/resume";
import { getAllBooks, getBook, getBookMarkdown, storeName } from "@/lib/books";
import { stripInlineMarkdown } from "@/lib/content-text";
import { getAllDigests, getDigest, getDigestMarkdown } from "@/lib/digests";
import { caseFullTitle, getCase, getCaseMarkdown, getCasesInReadingOrder, getPortfolio } from "@/lib/portfolio";
import { getAllPosts, getPost, getPostMarkdown } from "@/lib/posts";
import { absoluteUrl } from "@/lib/seo";
import { site } from "@/lib/site";

function formatLink(title: string, path: string, description = "") {
  const desc = description.replace(/\s+/g, " ").trim();
  const safeTitle = title.replace(/[[\]]/g, "");
  return `- [${safeTitle}](${absoluteUrl(path)})${desc ? `: ${desc}` : ""}`;
}

function resolveInternalMarkdownLinks(text: string): string {
  return text.replace(/\]\((\/[^)\s]+)\)/g, `](${site.url}$1)`);
}

function renderResumeEntry(entry: ResumeEntry): string {
  const header = `### ${entry.title} (${entry.subtitle}, ${entry.period})`;
  const links =
    entry.links && entry.links.length > 0
      ? `Links: ${entry.links.map((l) => `[${l.label}](${l.href})`).join(", ")}`
      : "";
  const works = entry.works
    .map((work) => {
      const items = work.items.map((item) => `- ${resolveInternalMarkdownLinks(item)}`).join("\n");
      return `#### ${work.title}\n- Stack: ${work.stack}\n${items}`;
    })
    .join("\n\n");

  return [header, links, entry.description, works].filter(Boolean).join("\n\n");
}

function renderSimpleEntries(entries: Entry[]): string {
  return entries
    .map((entry) => {
      const parts = [`**${entry.name}**`, entry.subtitle, entry.period, entry.detail].filter(Boolean);
      return `- ${parts.join(" · ")}`;
    })
    .join("\n");
}

export function renderResumeMarkdown(): string {
  const skills = resume.skills.map((row) => `- **${row.group}**: ${row.items.join(", ")}`).join("\n");
  const summary = resume.summary.map((item) => `- ${resolveInternalMarkdownLinks(item)}`).join("\n");
  const experience = resume.experience.map(renderResumeEntry).join("\n\n");
  const projects = resume.projects.map(renderResumeEntry).join("\n\n");

  return [
    `# ${resume.name} 이력서`,
    `> ${resume.role} · ${site.author} (${site.title})`,
    `- Canonical: ${absoluteUrl("/resume/")}\n- Email: ${site.email}\n- GitHub: ${site.github}\n- Blog: ${site.url}/`,
    `## Summary\n\n${summary}`,
    `## Skills\n\n${skills}`,
    `## Experience\n\n${experience}`,
    `## Projects\n\n${projects}`,
    `## Education\n\n${renderSimpleEntries(resume.education)}`,
    `## 직무 관련 교육 및 자격증\n\n${renderSimpleEntries(resume.training)}`,
  ].join("\n\n");
}

export function renderPortfolioOverviewMarkdown(): string {
  const sections = getPortfolio().map(({ project, groups }) => {
    const header = `## ${project.title} (${project.subtitle}, ${project.period})`;
    const links =
      project.links.length > 0 ? `Links: ${project.links.map((l) => `[${l.label}](${l.href})`).join(", ")}` : "";
    const groupText = groups
      .map((group) => {
        const heading = group.label ? `### ${group.label}\n\n` : "";
        const items = group.cases
          .map((item) => {
            const detail =
              item.highlights.length > 0
                ? item.highlights.map(stripInlineMarkdown).join(" · ")
                : item.summary;
            const tags = item.tags.length > 0 ? ` [${item.tags.join(", ")}]` : "";
            return `- [${item.title}](${absoluteUrl(`/portfolio/${item.slug}/`)}) ([Markdown](${absoluteUrl(`/portfolio/${item.slug}/index.md`)})): ${detail}${tags}`;
          })
          .join("\n");
        return `${heading}${items}`;
      })
      .join("\n\n");

    return [header, links, project.description, groupText].filter(Boolean).join("\n\n");
  });

  return [
    `# ${site.author} 포트폴리오`,
    `> 백엔드 엔지니어 ${site.author}(${site.title})의 프로젝트 설계, 장애 복구, 성능·비용 최적화 사례 모음`,
    `- Canonical: ${absoluteUrl("/portfolio/")}\n- Full Text: ${absoluteUrl("/llms-full.txt")}`,
    ...sections,
  ].join("\n\n");
}

export function renderPostMarkdown(slug: string): string | undefined {
  const post = getPost(slug);
  const body = getPostMarkdown(slug);
  if (!post || !body) return undefined;

  const metaLines = [
    `- Author: ${site.author} (${site.title})`,
    `- Published: ${post.date}`,
    ...(post.updated ? [`- Updated: ${post.updated}`] : []),
    ...(post.tags.length > 0 ? [`- Tags: ${post.tags.join(", ")}`] : []),
    `- Reading time: ${post.readingMinutes} min`,
    `- Canonical: ${absoluteUrl(`/posts/${post.slug}/`)}`,
  ];

  return [`# ${post.title}`, `> ${post.summary}`, metaLines.join("\n"), body].join("\n\n");
}

export function renderCaseMarkdown(slug: string): string | undefined {
  const item = getCase(slug);
  const body = getCaseMarkdown(slug);
  if (!item || !body) return undefined;

  const metaLines = [
    `- Project: ${item.project.title} (${item.project.subtitle}, ${item.project.period})`,
    ...(item.role ? [`- Role: ${item.role}`] : []),
    ...(item.tags.length > 0 ? [`- Tags: ${item.tags.join(", ")}`] : []),
    `- Author: ${site.author} (${site.title})`,
    `- Canonical: ${absoluteUrl(`/portfolio/${item.slug}/`)}`,
  ];

  const highlightsBlock =
    item.highlights.length > 0
      ? `## 핵심 성과\n\n${item.highlights.map((h) => `- ${resolveInternalMarkdownLinks(h)}`).join("\n")}`
      : "";

  return [
    `# ${caseFullTitle(item)}`,
    `> ${item.metaDescription}`,
    metaLines.join("\n"),
    highlightsBlock,
    body,
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function renderBookMarkdown(slug: string): string | undefined {
  const book = getBook(slug);
  const body = getBookMarkdown(slug);
  if (!book || !body) return undefined;

  const metaLines = [
    `- Book: ${book.title}`,
    `- Book Author: ${book.author}`,
    `- Reviewer: ${site.author} (${site.title})`,
    `- Published: ${book.date}`,
    ...(book.link ? [`- Reference: [${storeName(book.link)}](${book.link})`] : []),
    `- Canonical: ${absoluteUrl(`/books/${book.slug}/`)}`,
  ];

  return [`# ${book.title} 감상평`, `> ${book.summary || `${book.author} 「${book.title}」 감상평`}`, metaLines.join("\n"), body].join("\n\n");
}

export function renderDigestMarkdown(slug: string): string | undefined {
  const digest = getDigest(slug);
  const body = getDigestMarkdown(slug);
  if (!digest || !body) return undefined;

  const metaLines = [
    `- Curator: ${site.author} (${site.title})`,
    `- Published: ${digest.date}`,
    ...(digest.tags.length > 0 ? [`- Tags: ${digest.tags.join(", ")}`] : []),
    `- Reading time: ${digest.readingMinutes} min`,
    ...(digest.audio ? [`- Audio: ${digest.audio}`] : []),
    `- Canonical: ${absoluteUrl(`/digests/${digest.slug}/`)}`,
  ];

  const sourcesBlock =
    digest.sources.length > 0
      ? `## Sources\n\n${digest.sources.map((src) => `- [${src.title}](${src.url})`).join("\n")}`
      : "";

  return [`# ${digest.title}`, `> ${digest.summary || digest.title}`, metaLines.join("\n"), sourcesBlock, body]
    .filter(Boolean)
    .join("\n\n");
}

// llmstxt.org 규격: H1 사이트명, 인용구 요약, 핵심 안내, H2 섹션별 "- [제목](URL): 설명".
// 각 문서의 마크다운 미러(.md)와 전체 묶음(/llms-full.txt)을 함께 안내해 AI 에이전트가 토큰 낭비 없이 읽게 한다.
export function renderLlmsTxt(): string {
  const posts = getAllPosts().map((p) => {
    const tags = p.tags.length > 0 ? ` [${p.tags.join(", ")}]` : "";
    return formatLink(
      p.title,
      `/posts/${p.slug}/`,
      `(${p.date}) ${p.summary}${tags} — Markdown: ${absoluteUrl(`/posts/${p.slug}/index.md`)}`,
    );
  });

  const portfolio = getCasesInReadingOrder().map((c) => {
    const tags = c.tags.length > 0 ? ` [${c.tags.join(", ")}]` : "";
    return formatLink(
      caseFullTitle(c, ": "),
      `/portfolio/${c.slug}/`,
      `${c.metaDescription}${tags} — Markdown: ${absoluteUrl(`/portfolio/${c.slug}/index.md`)}`,
    );
  });

  const books = getAllBooks().map((b) =>
    formatLink(
      b.title,
      `/books/${b.slug}/`,
      `${b.author} 지음 (${b.date}) — ${b.summary || "감상평"} — Markdown: ${absoluteUrl(`/books/${b.slug}/index.md`)}`,
    ),
  );

  const digests = getAllDigests().map((d) => {
    const tags = d.tags.length > 0 ? ` [${d.tags.join(", ")}]` : "";
    return formatLink(
      d.title,
      `/digests/${d.slug}/`,
      `(${d.date}) ${d.summary || d.title}${tags} — Markdown: ${absoluteUrl(`/digests/${d.slug}/index.md`)}`,
    );
  });

  const skillSummary = resume.skills.map((g) => `${g.group}: ${g.items.join(", ")}`).join(" | ");
  const aliases = site.alternateNames.filter((name) => name !== site.author).join(", ");

  return [
    `# ${site.title}`,
    `> ${site.description}`,
    [
      `${site.author}(${aliases})는 ${resume.role}입니다. ${site.hero.intro.replace(/\n/g, " ")}`,
      `주요 기술 스택: ${skillSummary}.`,
      `전체 사이트 콘텐츠를 한 번에 읽으려면 [llms-full.txt](${absoluteUrl("/llms-full.txt")})를 참고하세요.`,
    ].join("\n\n"),
    [
      "## About",
      formatLink("Full Site Markdown (llms-full.txt)", "/llms-full.txt", "이력서, 포트폴리오 사례, 기술 글, 책 감상평 전체 마크다운 전문"),
      formatLink("Resume", "/resume/", `경력, 프로젝트, 기술 스택을 정리한 이력서 — Markdown: ${absoluteUrl("/resume.md")}`),
      formatLink("Portfolio", "/portfolio/", `프로젝트별 설계 및 장애 복구 사례 요약 — Markdown: ${absoluteUrl("/portfolio.md")}`),
      formatLink("RSS Feed", "/rss.xml", "최신 기술 글 RSS 2.0 피드"),
      formatLink("Digest RSS Feed", "/digests/rss.xml", "기술 아티클 Digest RSS 2.0 피드"),
      `- [GitHub](${site.github}): 오픈소스 및 프로젝트 저장소`,
    ].join("\n"),
    ["## Posts", ...posts].join("\n"),
    ...(digests.length > 0 ? [["## Digests", ...digests].join("\n")] : []),
    ["## Portfolio", ...portfolio].join("\n"),
    ["## Optional", ...books].join("\n"),
  ].join("\n\n");
}

// 사이트 전체 전문을 단일 마크다운 문서로 제공한다(GEO / AI 에이전트 일괄 수집용).
export function renderLlmsFullTxt(): string {
  const postDocs = getAllPosts()
    .map((p) => renderPostMarkdown(p.slug))
    .filter((doc): doc is string => Boolean(doc));

  const caseDocs = getCasesInReadingOrder()
    .map((c) => renderCaseMarkdown(c.slug))
    .filter((doc): doc is string => Boolean(doc));

  const bookDocs = getAllBooks()
    .map((b) => renderBookMarkdown(b.slug))
    .filter((doc): doc is string => Boolean(doc));

  const digestDocs = getAllDigests()
    .map((d) => renderDigestMarkdown(d.slug))
    .filter((doc): doc is string => Boolean(doc));

  return [
    `# ${site.title} — Full Knowledge Base`,
    `> ${site.description}`,
    `- Index: ${absoluteUrl("/llms.txt")}\n- Website: ${site.url}/\n- Author: ${site.author} (${resume.role})\n- GitHub: ${site.github}\n- Email: ${site.email}`,
    "---",
    renderResumeMarkdown(),
    "---",
    renderPortfolioOverviewMarkdown(),
    ...caseDocs.flatMap((doc) => ["---", doc]),
    ...postDocs.flatMap((doc) => ["---", doc]),
    ...digestDocs.flatMap((doc) => ["---", doc]),
    ...bookDocs.flatMap((doc) => ["---", doc]),
  ].join("\n\n");
}

export function markdownResponse(body: string): Response {
  return new Response(`${body}\n`, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}

export function plainTextResponse(body: string): Response {
  return new Response(`${body}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
