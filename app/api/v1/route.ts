import { ROUTES } from "@/constants/routes";
import { publicApi } from "@/lib/public-api";
import { absoluteUrl } from "@/lib/utils";

export const GET = publicApi(() =>
  Response.json({
    documentation: absoluteUrl(ROUTES.DEVELOPERS),
    health: absoluteUrl(ROUTES.API_HEALTH),
    openapi: absoluteUrl(ROUTES.OPENAPI),
    search: absoluteUrl(ROUTES.API_SEARCH),
    version: "v1",
  })
);
