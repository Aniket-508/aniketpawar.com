import {
  AGENT_SKILLS,
  MEDIA_TYPES,
  skillPath,
} from "@/constants/agent-discovery";
import { SITE } from "@/constants/site";
import { FALLBACK_SITE_ORIGIN } from "@/constants/url";
import { discoveryResponse } from "@/lib/discovery-response";
import { absoluteUrl } from "@/lib/utils";

export const dynamic = "force-static";

const publisher = new URL(FALLBACK_SITE_ORIGIN).hostname.replace(/^www\./u, "");

export const GET = () =>
  discoveryResponse(
    {
      entries: AGENT_SKILLS.map((skill) => ({
        description: skill.description,
        displayName: skill.displayName,
        identifier: `urn:air:${publisher}:${skill.name}:skill`,
        representativeQueries: skill.representativeQueries,
        type: MEDIA_TYPES.AGENT_SKILL,
        url: absoluteUrl(skillPath(skill.name)),
      })),
      host: { displayName: SITE.NAME },
      specVersion: "0.9",
    },
    MEDIA_TYPES.AI_CATALOG
  );
