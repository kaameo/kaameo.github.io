import type { Metadata } from "next";
import { projects } from "@/data/projects";
import { resume } from "@/data/resume";
import type { Book } from "@/lib/books";
import { stripInlineMarkdown } from "@/lib/content-text";
import type { DigestMeta } from "@/lib/digests";
import { caseFullTitle, getPortfolio, type Case } from "@/lib/portfolio";
import type { PostMeta } from "@/lib/posts";
import { site } from "@/lib/site";

export const PERSON_ID = `${site.url}/#person`;
export const WEBSITE_ID = `${site.url}/#website`;

export function absoluteUrl(pathname: string): string {
  if (/^https?:\/\//.test(pathname)) return pathname;
  const normalized = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return `${site.url}${normalized}`;
}

type OgImageInput = { url: string; width?: number; height?: number; alt: string };

const defaultOgImage = (alt = site.defaultTitle): OgImageInput => ({
  url: absoluteUrl(site.ogImage),
  width: 1200,
  height: 630,
  alt,
});

type PageMetadataInput = {
  title?: Metadata["title"];
  ogTitle?: string;
  description: string;
  path: string;
  markdownPath?: string;
  rssPath?: string;
  keywords?: string[];
  type?: "website" | "article" | "profile";
  publishedTime?: string;
  modifiedTime?: string;
  tags?: string[];
  image?: OgImageInput;
  robots?: Metadata["robots"];
};

// Next.js는 자식 페이지에 openGraph를 선언하면 상위 layout의 openGraph를 통째로 덮어쓴다.
// 모든 페이지에서 canonical, og:site_name, og:locale, og:url, og:image, twitter 카드를 빠짐없이 유지한다.
export function buildPageMetadata({
  title,
  ogTitle,
  description,
  path,
  markdownPath,
  rssPath = "/rss.xml",
  keywords,
  type = "website",
  publishedTime,
  modifiedTime,
  tags,
  image,
  robots,
}: PageMetadataInput): Metadata {
  const url = absoluteUrl(path);
  const resolvedOgTitle =
    ogTitle ?? (typeof title === "string" ? title : title && "absolute" in title ? title.absolute : site.defaultTitle);
  const ogImage = image ?? defaultOgImage(resolvedOgTitle);
  const types: Record<string, string> = {
    "application/rss+xml": rssPath,
    "text/plain": "/llms.txt",
  };
  if (markdownPath) {
    types["text/markdown"] = markdownPath;
  }

  const openGraphBase = {
    siteName: site.title,
    locale: site.locale,
    url,
    title: resolvedOgTitle,
    description,
    images: [ogImage],
  };

  const openGraph: Metadata["openGraph"] =
    type === "article"
      ? {
          ...openGraphBase,
          type: "article",
          publishedTime,
          modifiedTime,
          authors: [site.url],
          tags,
        }
      : type === "profile"
        ? {
            ...openGraphBase,
            type: "profile",
            username: site.title,
          }
        : {
            ...openGraphBase,
            type: "website",
          };

  return {
    ...(title ? { title } : {}),
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: { canonical: path, types },
    openGraph,
    twitter: {
      card: "summary_large_image",
      title: resolvedOgTitle,
      description,
      images: [ogImage.url],
    },
    ...(robots ? { robots } : {}),
  };
}

// ---------- JSON-LD (Schema.org) ----------

const knowsAboutList = [
  ...resume.skills.flatMap((group) => group.items),
  "분산 시스템",
  "데이터 정합성",
  "장애 복구",
  "MSA",
  "GraalVM Native Image",
];

export function personNode() {
  const primaryEmployment = resume.experience[0];
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: site.author,
    alternateName: site.alternateNames,
    url: `${site.url}/`,
    jobTitle: resume.role,
    description: site.hero.intro.replace(/\n/g, " "),
    email: `mailto:${site.email}`,
    sameAs: [site.github],
    knowsAbout: knowsAboutList,
    alumniOf: resume.education.map((edu) => ({
      "@type": "CollegeOrUniversity",
      name: edu.name,
    })),
    ...(primaryEmployment
      ? {
          worksFor: {
            "@type": "Organization",
            name: primaryEmployment.title,
          },
        }
      : {}),
    hasCredential: resume.training.map((item) => ({
      "@type": "EducationalOccupationalCredential",
      name: item.name,
      recognizedBy: {
        "@type": "Organization",
        name: item.subtitle,
      },
    })),
  };
}

export function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${site.url}/`,
    name: site.title,
    alternateName: ["홍진수 기술 블로그", "kaameo.log"],
    description: site.description,
    inLanguage: site.language,
    author: { "@id": PERSON_ID },
    publisher: { "@id": PERSON_ID },
  };
}

export function breadcrumbNode(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function homeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(),
      personNode(),
      {
        "@type": "ProfilePage",
        "@id": `${site.url}/#webpage`,
        url: `${site.url}/`,
        name: site.defaultTitle,
        description: site.description,
        inLanguage: site.language,
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": PERSON_ID },
      },
    ],
  };
}

export function postsListJsonLd(posts: PostMeta[]) {
  const url = absoluteUrl("/posts/");
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(),
      personNode(),
      breadcrumbNode([
        { name: "Home", path: "/" },
        { name: "Post", path: "/posts/" },
      ]),
      {
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name: `Post | ${site.title}`,
        description: `${site.author}의 백엔드·분산 시스템·AI 개발 기술 글 목록`,
        inLanguage: site.language,
        isPartOf: { "@id": WEBSITE_ID },
        author: { "@id": PERSON_ID },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: posts.length,
          itemListElement: posts.map((post, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            url: absoluteUrl(`/posts/${post.slug}/`),
            name: post.title,
          })),
        },
      },
    ],
  };
}

export function postJsonLd(post: PostMeta) {
  const path = `/posts/${post.slug}/`;
  const url = absoluteUrl(path);
  const images = [post.image, ...post.images].filter((img): img is string => Boolean(img)).map(absoluteUrl);
  if (images.length === 0) images.push(absoluteUrl(site.ogImage));

  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(),
      personNode(),
      breadcrumbNode([
        { name: "Home", path: "/" },
        { name: "Post", path: "/posts/" },
        { name: post.title, path },
      ]),
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: post.title,
        description: post.summary,
        url,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        datePublished: post.date,
        dateModified: post.updated ?? post.date,
        inLanguage: site.language,
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        keywords: post.tags,
        wordCount: post.wordCount,
        timeRequired: `PT${post.readingMinutes}M`,
        image: images,
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: [".post-header h1", ".prose > p:first-of-type"],
        },
      },
    ],
  };
}

export function portfolioIndexJsonLd() {
  const url = absoluteUrl("/portfolio/");
  const cases = getPortfolio().flatMap(({ groups }) => groups.flatMap((g) => g.cases));

  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(),
      personNode(),
      breadcrumbNode([
        { name: "Home", path: "/" },
        { name: "Portfolio", path: "/portfolio/" },
      ]),
      {
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name: `${site.author} 포트폴리오`,
        description: `백엔드 엔지니어 ${site.author}의 프로젝트 포트폴리오 — ${projects.map((p) => p.title).join(", ")} 설계 및 트러블슈팅 사례`,
        inLanguage: site.language,
        isPartOf: { "@id": WEBSITE_ID },
        author: { "@id": PERSON_ID },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: cases.length,
          itemListElement: cases.map((item, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            url: absoluteUrl(`/portfolio/${item.slug}/`),
            name: caseFullTitle(item),
          })),
        },
      },
    ],
  };
}

export function caseJsonLd(item: Case) {
  const path = `/portfolio/${item.slug}/`;
  const url = absoluteUrl(path);
  const images = item.images.length > 0 ? item.images.map(absoluteUrl) : [absoluteUrl(site.ogImage)];
  const abstract =
    item.highlights.length > 0 ? item.highlights.map(stripInlineMarkdown).join(" · ") : item.summary;

  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(),
      personNode(),
      breadcrumbNode([
        { name: "Home", path: "/" },
        { name: "Portfolio", path: "/portfolio/" },
        { name: item.title, path },
      ]),
      {
        "@type": "TechArticle",
        "@id": `${url}#article`,
        headline: caseFullTitle(item),
        name: item.title,
        description: item.metaDescription,
        abstract,
        url,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        ...(item.updated ? { dateModified: item.updated } : {}),
        inLanguage: site.language,
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        about: {
          "@type": "SoftwareApplication",
          name: item.project.title,
          description: item.project.description.replace(/\n/g, " "),
          ...(item.project.links[0] ? { url: item.project.links[0].href } : {}),
        },
        keywords: item.tags,
        wordCount: item.wordCount,
        image: images,
      },
    ],
  };
}

export function resumeJsonLd() {
  const url = absoluteUrl("/resume/");
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(),
      personNode(),
      breadcrumbNode([
        { name: "Home", path: "/" },
        { name: "Resume", path: "/resume/" },
      ]),
      {
        "@type": "ProfilePage",
        "@id": `${url}#webpage`,
        url,
        name: `${resume.name} 이력서`,
        description: `백엔드 엔지니어 ${resume.name} 이력서 — 경력, 프로젝트, 기술 스택, 학력 및 자격증`,
        inLanguage: site.language,
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": PERSON_ID },
      },
    ],
  };
}

export function booksListJsonLd(books: Book[]) {
  const url = absoluteUrl("/books/");
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(),
      personNode(),
      breadcrumbNode([
        { name: "Home", path: "/" },
        { name: "Book", path: "/books/" },
      ]),
      {
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name: `Book | ${site.title}`,
        description: `백엔드 엔지니어 ${site.author}가 읽은 기술 서적 감상평 목록`,
        inLanguage: site.language,
        isPartOf: { "@id": WEBSITE_ID },
        author: { "@id": PERSON_ID },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: books.length,
          itemListElement: books.map((book, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            url: absoluteUrl(`/books/${book.slug}/`),
            name: book.title,
          })),
        },
      },
    ],
  };
}

export function bookReviewJsonLd(book: Book) {
  const path = `/books/${book.slug}/`;
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(),
      personNode(),
      breadcrumbNode([
        { name: "Home", path: "/" },
        { name: "Book", path: "/books/" },
        { name: book.title, path },
      ]),
      {
        "@type": "Review",
        "@id": `${url}#review`,
        name: `${book.title} 감상평`,
        description: book.summary || `${book.author} 「${book.title}」 감상평`,
        datePublished: book.date,
        inLanguage: site.language,
        url,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        wordCount: book.wordCount,
        itemReviewed: {
          "@type": "Book",
          name: book.title,
          author: {
            "@type": "Person",
            name: book.author,
          },
          image: absoluteUrl(book.cover),
          ...(book.link ? { sameAs: book.link } : {}),
        },
      },
    ],
  };
}

export function digestsListJsonLd(digests: DigestMeta[]) {
  const url = absoluteUrl("/digests/");
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(),
      personNode(),
      breadcrumbNode([
        { name: "Home", path: "/" },
        { name: "Digest", path: "/digests/" },
      ]),
      {
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name: `Digest | ${site.title}`,
        description: `${site.author}가 선별한 외부 기술 아티클 요약, 개인 관점, 오디오 브리핑 모음`,
        inLanguage: site.language,
        isPartOf: { "@id": WEBSITE_ID },
        author: { "@id": PERSON_ID },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: digests.length,
          itemListElement: digests.map((digest, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            url: absoluteUrl(`/digests/${digest.slug}/`),
            name: digest.title,
          })),
        },
      },
    ],
  };
}

export function digestJsonLd(digest: DigestMeta) {
  const path = `/digests/${digest.slug}/`;
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(),
      personNode(),
      breadcrumbNode([
        { name: "Home", path: "/" },
        { name: "Digest", path: "/digests/" },
        { name: digest.title, path },
      ]),
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: digest.title,
        description: digest.summary || digest.title,
        url,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        datePublished: digest.date,
        dateModified: digest.date,
        inLanguage: site.language,
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        keywords: digest.tags,
        wordCount: digest.wordCount,
        timeRequired: `PT${digest.readingMinutes}M`,
        image: [absoluteUrl(site.ogImage)],
        ...(digest.sources.length > 0
          ? {
              citation: digest.sources.map((src) => ({
                "@type": "CreativeWork",
                name: src.title,
                url: src.url,
              })),
            }
          : {}),
        ...(digest.audio
          ? {
              audio: {
                "@type": "AudioObject",
                name: digest.audioTitle ?? `${digest.title} 오디오 브리핑`,
                contentUrl: digest.audio,
              },
            }
          : {}),
      },
    ],
  };
}
