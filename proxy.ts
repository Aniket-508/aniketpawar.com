import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { twins } from "@/lib/agentside";

export const proxy = (request: NextRequest) =>
  twins.handle(request, () => Promise.resolve(NextResponse.next()));

export const config = {
  matcher: [
    "/((?!_next/|api/|r/|fonts/|og$|vcard$|robots\\.txt$|sitemap\\.xml$|manifest\\.webmanifest$|favicon|apple-touch-icon|android-chrome|profile\\.jpg$|resume\\.pdf$).*)",
  ],
};
