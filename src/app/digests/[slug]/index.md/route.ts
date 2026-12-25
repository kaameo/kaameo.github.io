import { getAllDigests } from "@/lib/digests";
import { markdownResponse, renderDigestMarkdown } from "@/lib/llms";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  const params = getAllDigests().map((digest) => ({ slug: digest.slug }));
  return params.length > 0 ? params : [{ slug: "_" }];
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const content = renderDigestMarkdown(slug);
  if (!content) return new Response("Not Found", { status: 404 });
  return markdownResponse(content);
}
