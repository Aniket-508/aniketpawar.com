import { z } from "zod";

import { SEARCH_LIMIT } from "@/constants/agent-discovery";
import { publicApi } from "@/lib/public-api";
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

export const GET = publicApi((request) => {
  const parsed = searchSchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams)
  );

  if (!parsed.success) {
    return Response.json(
      {
        error: "INVALID_QUERY",
        message: `Pass q (1-${SEARCH_LIMIT.QUERY_LENGTH} characters) and an optional limit (1-${SEARCH_LIMIT.MAX}).`,
      },
      { status: 400 }
    );
  }

  const { limit, q } = parsed.data;
  return Response.json({ query: q, results: searchSite(q, limit) });
});
