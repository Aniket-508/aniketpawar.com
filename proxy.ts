import { negotiateFormat } from "@usenotra/agentside";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { ROUTES } from "@/constants/routes";
import { agentsideConfig, hasPage, twins } from "@/lib/agentside";

const HOME_LINKS = [
  `<${ROUTES.AI_CATALOG}>; rel="ai-catalog"`,
  `<${ROUTES.API_CATALOG}>; rel="api-catalog"`,
  `<${ROUTES.OPENAPI}>; rel="service-desc"`,
  `<${ROUTES.DEVELOPERS}>; rel="service-doc"`,
].join(", ");

export const proxy = async (request: NextRequest) => {
  const { pathname } = request.nextUrl;
  // Agentside falls back to HTML when it cannot render a page URL.
  // Capture the preference before that fallback changes the Accept header.
  const wantsMarkdown =
    negotiateFormat(
      request.headers.get("accept"),
      agentsideConfig.accept ?? "contains"
    ) === "markdown";

  const response = await twins.handle(request, () => {
    if (
      wantsMarkdown &&
      (request.method === "GET" || request.method === "HEAD") &&
      !hasPage(pathname)
    ) {
      return twins.serve(request);
    }
    return Promise.resolve(NextResponse.next());
  });

  if (pathname === ROUTES.HOME) {
    response.headers.append("Link", HOME_LINKS);
  }
  return response;
};

export const config = {
  matcher: [
    "/((?!_next/|api$|api/|r/|\\.well-known/|mcp$|mcp/|openapi\\.json$|downloads/|fonts/|og$|vcard$|robots\\.txt$|sitemap\\.xml$|manifest\\.webmanifest$|favicon|apple-touch-icon|android-chrome|profile\\.jpg$|resume\\.pdf$).*)",
  ],
};
