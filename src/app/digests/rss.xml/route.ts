import { getAllDigests } from "@/lib/digests";
import { site } from "@/lib/site";

export const dynamic = "force-static";

function escape(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function audioMimeType(url: string): string {
  const lower = url.toLowerCase();
  if (lower.endsWith(".m4a")) return "audio/mp4";
  if (lower.endsWith(".wav")) return "audio/wav";
  if (lower.endsWith(".ogg") || lower.endsWith(".opus")) return "audio/ogg";
  return "audio/mpeg";
}

export function GET() {
  const digests = getAllDigests();
  const lastBuildDate = digests[0] ? new Date(digests[0].date).toUTCString() : new Date().toUTCString();

  const items = digests
    .map((digest) => {
      const url = `${site.url}/digests/${digest.slug}/`;
      const categories = digest.tags.map((tag) => `<category>${escape(tag)}</category>`).join("");
      const enclosure = digest.audio
        ? `<enclosure url="${escape(digest.audio)}" length="0" type="${audioMimeType(digest.audio)}"/>`
        : "";
      return [
        "<item>",
        `<title>${escape(digest.title)}</title>`,
        `<link>${url}</link>`,
        `<guid isPermaLink="true">${url}</guid>`,
        `<pubDate>${new Date(digest.date).toUTCString()}</pubDate>`,
        `<dc:creator>${escape(site.author)}</dc:creator>`,
        `<description>${escape(digest.summary || digest.title)}</description>`,
        enclosure,
        categories,
        "</item>",
      ].join("");
    })
    .join("");

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    "<channel>",
    `<title>${escape(`${site.title} Digest`)}</title>`,
    `<link>${site.url}/digests/</link>`,
    `<atom:link href="${site.url}/digests/rss.xml" rel="self" type="application/rss+xml"/>`,
    `<description>${escape("골라 읽고, 요약하고, 생각을 덧붙입니다.")}</description>`,
    `<language>${site.language}</language>`,
    `<lastBuildDate>${lastBuildDate}</lastBuildDate>`,
    items,
    "</channel>",
    "</rss>",
  ].join("");

  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
