import { MEDIA_TYPES } from "@/constants/agent-discovery";
import openapi from "@/constants/openapi.json";
import { SITE } from "@/constants/site";
import { discoveryResponse } from "@/lib/discovery-response";

export const dynamic = "force-static";

export const GET = () =>
  discoveryResponse(
    { ...openapi, servers: [{ url: SITE.URL }] },
    MEDIA_TYPES.OPENAPI
  );
