import { markdownResponse, renderPostMarkdown } from "@/lib/llms";
import { getAllPosts } from "@/lib/posts";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const content = renderPostMarkdown(slug);
  if (!content) return new Response("Not Found", { status: 404 });
  return markdownResponse(content);
}
