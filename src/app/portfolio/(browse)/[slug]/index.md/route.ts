import { markdownResponse, renderCaseMarkdown } from "@/lib/llms";
import { getAllCases } from "@/lib/portfolio";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllCases().map((item) => ({ slug: item.slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const content = renderCaseMarkdown(slug);
  if (!content) return new Response("Not Found", { status: 404 });
  return markdownResponse(content);
}
