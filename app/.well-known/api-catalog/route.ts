import { MEDIA_TYPES } from "@/constants/agent-discovery";
import { ROUTES } from "@/constants/routes";
import { discoveryResponse } from "@/lib/discovery-response";
import { absoluteUrl } from "@/lib/utils";

export const dynamic = "force-static";

const describeApi = (anchor: string, documentation: string, type: string) => ({
  anchor: absoluteUrl(anchor),
  "service-desc": [
    { href: absoluteUrl(ROUTES.OPENAPI), type: MEDIA_TYPES.OPENAPI },
  ],
  "service-doc": [{ href: absoluteUrl(documentation), type }],
  status: [{ href: absoluteUrl(ROUTES.API_HEALTH), type: "application/json" }],
});

export const GET = () =>
  discoveryResponse(
    {
      linkset: [
        describeApi(ROUTES.API_SEARCH, ROUTES.LLMS, "text/plain"),
        describeApi(ROUTES.REGISTRY_JSON, ROUTES.REGISTRY, "text/html"),
      ],
    },
    MEDIA_TYPES.API_CATALOG,
    { Link: `<${ROUTES.API_CATALOG}>; rel="api-catalog"` }
  );
