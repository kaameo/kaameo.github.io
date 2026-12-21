import { markdownResponse, renderPortfolioOverviewMarkdown } from "@/lib/llms";

export const dynamic = "force-static";

export function GET() {
  return markdownResponse(renderPortfolioOverviewMarkdown());
}
