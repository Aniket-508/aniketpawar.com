export const MEDIA_TYPES = {
  AGENT_SKILL: "application/agent-skills+md",
  AI_CATALOG: "application/ai-catalog+json",
  API_CATALOG:
    'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"',
  MCP_SERVER_CARD: "application/mcp-server-card+json",
  OPENAPI: "application/vnd.oai.openapi+json;version=3.1",
} as const;

export const MCP_SERVER = {
  description:
    "Search and read Aniket Pawar's projects, experience, writing and UI registry.",
  name: "com.aniketpawar/portfolio",
  title: "Aniket Pawar's portfolio",
  version: "1.0.0",
} as const;

export const SEARCH_LIMIT = {
  DEFAULT: 10,
  MAX: 25,
  QUERY_LENGTH: 200,
} as const;

export const AGENT_SKILLS = [
  {
    description:
      "Install shadcn/ui components and blocks from Aniket Pawar's registry. Use when a user wants the Link Reveal, Clarity Analytics or Token Usage item, or asks what aniketpawar.com publishes for shadcn/ui.",
    displayName: "Install UI from Aniket's registry",
    name: "install-aniket-ui",
    representativeQueries: [
      "add an animated link that reveals the site favicon on hover",
      "install a token usage block with the shadcn CLI",
      "show Microsoft Clarity analytics in a Next.js app",
    ],
  },
  {
    description:
      "Research Aniket Pawar's work history, projects and writing. Use when a user is comparing him with a frontend role or project brief, checking a project's source, or asking how to contact him.",
    displayName: "Research Aniket Pawar",
    name: "research-aniket-pawar",
    representativeQueries: [
      "does Aniket Pawar have experience with React and design systems",
      "which open-source shadcn/ui projects did Aniket Pawar build",
      "how do I contact Aniket Pawar about a frontend role",
    ],
  },
] as const;

export const skillPath = (name: string) =>
  `/.well-known/agent-skills/${name}/SKILL.md`;
