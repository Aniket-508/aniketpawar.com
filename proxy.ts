import { negotiateFormat } from "@usenotra/agentside";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { agentsideConfig, hasPage, twins } from "@/lib/agentside";

export const proxy = (request: NextRequest) => {
  const { pathname } = request.nextUrl;
  // Agentside falls back to HTML when it cannot render a page URL.
  // Capture the preference before that fallback changes the Accept header.
  const wantsMarkdown =
    negotiateFormat(
      request.headers.get("accept"),
      agentsideConfig.accept ?? "contains"
    ) === "markdown";

  return twins.handle(request, () => {
    if (
      wantsMarkdown &&
      (request.method === "GET" || request.method === "HEAD") &&
      !hasPage(pathname)
    ) {
      return twins.serve(request);
    }
    return Promise.resolve(NextResponse.next());
  });
};

export const config = {
  matcher: [
    "/((?!_next/|api/|r/|fonts/|og$|vcard$|robots\\.txt$|sitemap\\.xml$|manifest\\.webmanifest$|favicon|apple-touch-icon|android-chrome|profile\\.jpg$|resume\\.pdf$).*)",
  ],
};
