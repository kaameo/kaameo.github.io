import { getAllBooks } from "@/lib/books";
import { markdownResponse, renderBookMarkdown } from "@/lib/llms";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  const params = getAllBooks().map((book) => ({ slug: book.slug }));
  return params.length > 0 ? params : [{ slug: "_" }];
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const content = renderBookMarkdown(slug);
  if (!content) return new Response("Not Found", { status: 404 });
  return markdownResponse(content);
}
