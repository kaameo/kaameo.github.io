import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { cleanMdxForLlm, countWords, readingMinutes } from "./content-text";
import { normalizeDate } from "./date";

const DIGESTS_DIR = path.join(process.cwd(), "content", "digests");

export type DigestSource = {
  title: string;
  url: string;
};

export type DigestMeta = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  sources: DigestSource[];
  audio?: string;
  audioTitle?: string;
  readingMinutes: number;
  wordCount: number;
};

export type Digest = DigestMeta & { draft: boolean };

type DigestFile = { slug: string; file: string };

const DEV = process.env.NODE_ENV === "development";

function parseSources(raw: unknown): DigestSource[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
    .map((item) => ({
      title: String(item.title ?? item.url ?? ""),
      url: String(item.url ?? ""),
    }))
    .filter((item) => Boolean(item.url));
}

function listFiles(): DigestFile[] {
  if (!fs.existsSync(DIGESTS_DIR)) return [];
  return fs
    .readdirSync(DIGESTS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".mdx") && !entry.name.startsWith("_"))
    .map((entry) => ({
      slug: entry.name.replace(/\.mdx$/, ""),
      file: path.join(DIGESTS_DIR, entry.name),
    }));
}

function readDigest({ slug, file }: DigestFile): Digest | null {
  const raw = fs.readFileSync(file, "utf8");
  const { data, content } = matter(raw);
  const draft = Boolean(data.draft);
  if (draft && !DEV) return null;

  const audio = data.audio ? String(data.audio).trim() : undefined;
  const audioTitle = data.audioTitle ? String(data.audioTitle).trim() : undefined;

  return {
    slug,
    title: String(data.title ?? ""),
    date: normalizeDate(data.date),
    summary: String(data.summary ?? ""),
    tags: Array.isArray(data.tags) ? data.tags.map(String).filter(Boolean) : [],
    sources: parseSources(data.sources),
    audio: audio || undefined,
    audioTitle: audioTitle || undefined,
    readingMinutes: readingMinutes(content),
    wordCount: countWords(content),
    draft,
  };
}

let cache: Digest[] | null = null;

function loadDigests(): Digest[] {
  if (cache) return cache;
  const digests = listFiles()
    .map(readDigest)
    .filter((d): d is Digest => d !== null)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
  if (!DEV) cache = digests;
  return digests;
}

export function getAllDigests(): DigestMeta[] {
  return loadDigests()
    .filter((d) => !d.draft)
    .map(({ draft: _draft, ...meta }) => meta);
}

export function getDigestSlugs(): string[] {
  return loadDigests().map((d) => d.slug);
}

export function getDigest(slug: string): Digest | undefined {
  return loadDigests().find((d) => d.slug === slug);
}

export function getDigestMarkdown(slug: string): string | undefined {
  const source = listFiles().find((s) => s.slug === slug);
  if (!source) return undefined;
  const { data, content } = matter(fs.readFileSync(source.file, "utf8"));
  if (data.draft && !DEV) return undefined;
  return cleanMdxForLlm(content);
}
