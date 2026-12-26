import {
  AGENT_SKILLS,
  MCP_SERVER,
  MEDIA_TYPES,
  skillPath,
} from "@/constants/agent-discovery";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";
import { FALLBACK_SITE_ORIGIN } from "@/constants/url";
import { discoveryResponse } from "@/lib/discovery-response";
import { absoluteUrl } from "@/lib/utils";

export const dynamic = "force-static";

const publisher = new URL(FALLBACK_SITE_ORIGIN).hostname.replace(/^www\./u, "");

export const GET = () =>
  discoveryResponse(
    {
      entries: [
        {
          description: MCP_SERVER.description,
          displayName: MCP_SERVER.title,
          identifier: `urn:air:${publisher}:portfolio:mcp`,
          representativeQueries: [
            "find Aniket Pawar's React and Next.js projects",
            "read Aniket Pawar's work experience",
            "search Aniket Pawar's shadcn/ui components",
          ],
          type: MEDIA_TYPES.MCP_SERVER_CARD,
          url: absoluteUrl(ROUTES.MCP_CARD),
        },
        {
          description:
            "Search the site and read its shadcn/ui registry over HTTP.",
          displayName: "Portfolio search and UI registry API",
          identifier: `urn:air:${publisher}:portfolio:api`,
          representativeQueries: [
            "search aniketpawar.com for a project",
            "list the shadcn/ui registry items on aniketpawar.com",
          ],
          type: MEDIA_TYPES.OPENAPI,
          url: absoluteUrl(ROUTES.OPENAPI),
        },
        ...AGENT_SKILLS.map((skill) => ({
          description: skill.description,
          displayName: skill.displayName,
          identifier: `urn:air:${publisher}:${skill.name}:skill`,
          representativeQueries: skill.representativeQueries,
          type: MEDIA_TYPES.AGENT_SKILL,
          url: absoluteUrl(skillPath(skill.name)),
        })),
      ],
      host: { displayName: SITE.NAME },
      specVersion: "1.0",
    },
    MEDIA_TYPES.AI_CATALOG
  );
