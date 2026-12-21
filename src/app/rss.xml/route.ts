import { getAllPosts } from "@/lib/posts";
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

export function GET() {
  const posts = getAllPosts();
  const lastBuildDate = posts[0] ? new Date(posts[0].updated ?? posts[0].date).toUTCString() : new Date().toUTCString();

  const items = posts
    .map((post) => {
      const url = `${site.url}/posts/${post.slug}/`;
      const categories = post.tags.map((tag) => `<category>${escape(tag)}</category>`).join("");
      return [
        "<item>",
        `<title>${escape(post.title)}</title>`,
        `<link>${url}</link>`,
        `<guid isPermaLink="true">${url}</guid>`,
        `<pubDate>${new Date(post.date).toUTCString()}</pubDate>`,
        `<dc:creator>${escape(site.author)}</dc:creator>`,
        `<description>${escape(post.summary)}</description>`,
        categories,
        "</item>",
      ].join("");
    })
    .join("");

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    "<channel>",
    `<title>${escape(site.defaultTitle)}</title>`,
    `<link>${site.url}/</link>`,
    `<atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml"/>`,
    `<description>${escape(site.description)}</description>`,
    `<language>${site.language}</language>`,
    `<lastBuildDate>${lastBuildDate}</lastBuildDate>`,
    items,
    "</channel>",
    "</rss>",
  ].join("");

  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
