import { ROUTES } from "@/constants/routes";

export const DEVELOPER_GUIDES = {
  api: {
    description:
      "Search Aniket Pawar’s projects, experience and writing, or fetch source files from the UI registry. The API is public and read-only.",
    path: ROUTES.DEVELOPERS,
    title: "Aniket Pawar API documentation",
  },
  cli: {
    description:
      "Search the portfolio, read Markdown pages and fetch shadcn/ui registry items from a terminal with Node.js.",
    path: ROUTES.CLI,
    title: "Aniket Pawar CLI",
  },
  mcp: {
    description:
      "Connect an MCP client to search Aniket Pawar’s public portfolio and read the matching pages as Markdown.",
    path: ROUTES.MCP_DOCS,
    title: "Aniket Pawar MCP server",
  },
} as const;

export type GuideName = keyof typeof DEVELOPER_GUIDES;
