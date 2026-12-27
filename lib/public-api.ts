import { isIP } from "node:net";

import type { NextRequest } from "next/server";

import { ROUTES } from "@/constants/routes";
import { env } from "@/env";

const REQUEST_LIMIT = 60;
const WINDOW_SECONDS = 60;
const MAX_CLIENTS = 10_000;

const publicResponse = (response: Response) => {
  const { headers } = response;
  headers.set("Access-Control-Allow-Origin", "*");
  headers.set(
    "Access-Control-Expose-Headers",
    "RateLimit, RateLimit-Policy, RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset, Retry-After"
  );
  headers.set("Cache-Control", "no-store");
  headers.set(
    "Link",
    `<${ROUTES.DEVELOPERS}>; rel="service-doc", <${ROUTES.OPENAPI}>; rel="service-desc"`
  );
  return response;
};

// A fixed window per handler and server instance. No shared storage is required.
export const publicApi = (handler: (request: NextRequest) => Response) => {
  const counts = new Map<string, number>();
  let resetAt = 0;

  return (request: NextRequest) => {
    // Vercel overwrites X-Forwarded-For. Direct Next.js requests have no trusted IP.
    const client =
      env.VERCEL === "1" ? request.headers.get("x-forwarded-for") : null;
    if (!client || !isIP(client)) {
      return publicResponse(handler(request));
    }

    const now = Math.floor(Date.now() / 1000);
    if (now >= resetAt) {
      counts.clear();
      resetAt = now + WINDOW_SECONDS;
    }

    // Bound memory without pooling unrelated clients into a shared quota.
    if (counts.size >= MAX_CLIENTS && !counts.has(client)) {
      return publicResponse(handler(request));
    }
    const count = counts.get(client) ?? 0;
    const remaining = Math.max(0, REQUEST_LIMIT - count - 1);
    const seconds = resetAt - now;
    const limited = count >= REQUEST_LIMIT;
    if (!limited) {
      counts.set(client, count + 1);
    }

    const response = limited
      ? Response.json(
          {
            error: "RATE_LIMITED",
            message: "Wait for the next request window.",
          },
          { headers: { "Retry-After": String(seconds) }, status: 429 }
        )
      : handler(request);

    const { headers } = response;
    headers.set(
      "RateLimit-Policy",
      `"public-api";q=${REQUEST_LIMIT};w=${WINDOW_SECONDS}`
    );
    headers.set("RateLimit", `"public-api";r=${remaining};t=${seconds}`);
    headers.set("RateLimit-Limit", String(REQUEST_LIMIT));
    headers.set("RateLimit-Remaining", String(remaining));
    headers.set("RateLimit-Reset", String(seconds));
    return publicResponse(response);
  };
};
