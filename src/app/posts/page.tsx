import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import PostList from "@/components/PostList";
import { getAllPosts } from "@/lib/posts";
import { buildPageMetadata, postsListJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: "Post",
  ogTitle: `Post | ${site.title}`,
  description: `백엔드 엔지니어 ${site.author}(${site.title})의 기술 글 목록 — Spring Boot, GraalVM, Kubernetes, 분산 시스템, AI 에이전트 개발 경험.`,
  path: "/posts/",
});

export default function PostsPage() {
  const posts = getAllPosts();
  const pageCount = Math.max(1, Math.ceil(posts.length / site.postsPerPage));
  return (
    <>
      <JsonLd data={postsListJsonLd(posts)} />
      <PostList posts={posts.slice(0, site.postsPerPage)} total={posts.length} page={1} pageCount={pageCount} />
    </>
  );
}
