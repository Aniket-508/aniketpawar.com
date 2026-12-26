import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { AGENT_SKILLS, skillPath } from "@/constants/agent-discovery";
import { discoveryResponse } from "@/lib/discovery-response";

export const dynamic = "force-static";

export const GET = async () => {
  const skills = await Promise.all(
    AGENT_SKILLS.map(async ({ description, name }) => {
      const url = skillPath(name);
      const artifact = await readFile(path.join(process.cwd(), "public", url));
      const digest = createHash("sha256").update(artifact).digest("hex");
      return {
        description,
        digest: `sha256:${digest}`,
        name,
        type: "skill-md",
        url,
      };
    })
  );

  return discoveryResponse(
    {
      $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
      skills,
    },
    "application/json"
  );
};
