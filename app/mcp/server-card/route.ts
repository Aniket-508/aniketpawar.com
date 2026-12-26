import { MCP_SERVER, MEDIA_TYPES } from "@/constants/agent-discovery";
import { LINK } from "@/constants/links";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";
import { discoveryResponse } from "@/lib/discovery-response";
import { absoluteUrl } from "@/lib/utils";

export const dynamic = "force-static";

export const GET = () =>
  discoveryResponse(
    {
      $schema:
        "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
      ...MCP_SERVER,
      remotes: [{ type: "streamable-http", url: absoluteUrl(ROUTES.MCP) }],
      repository: { source: "github", url: LINK.GITHUB_REPO },
      websiteUrl: SITE.URL,
    },
    MEDIA_TYPES.MCP_SERVER_CARD
  );
