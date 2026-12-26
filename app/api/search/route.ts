import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { SEARCH_LIMIT } from "@/constants/agent-discovery";
import { searchSite } from "@/lib/site-search";

const searchSchema = z.object({
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(SEARCH_LIMIT.MAX)
    .default(SEARCH_LIMIT.DEFAULT),
  q: z.string().trim().min(1).max(SEARCH_LIMIT.QUERY_LENGTH),
});

const headers = { "Access-Control-Allow-Origin": "*" };

export const GET = (request: NextRequest) => {
  const parsed = searchSchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams)
  );

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "INVALID_QUERY",
        message: `Pass q (1-${SEARCH_LIMIT.QUERY_LENGTH} characters) and an optional limit (1-${SEARCH_LIMIT.MAX}).`,
      },
      { headers, status: 400 }
    );
  }

  const { limit, q } = parsed.data;
  return NextResponse.json(
    { query: q, results: searchSite(q, limit) },
    { headers }
  );
};
