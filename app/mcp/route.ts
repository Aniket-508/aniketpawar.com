import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";

import { MCP_SERVER, SEARCH_LIMIT } from "@/constants/agent-discovery";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";
import { hasPage, twins } from "@/lib/agentside";
import { searchSite } from "@/lib/site-search";
import { absoluteUrl } from "@/lib/utils";

const CORS_HEADERS = {
  "Access-Control-Allow-Headers":
    "Accept, Authorization, Content-Type, Last-Event-ID, Mcp-Method, Mcp-Name, Mcp-Protocol-Version, Mcp-Session-Id",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Origin": "*",
};

const READ_ONLY = { openWorldHint: false, readOnlyHint: true } as const;

const readPage = async (path: string): Promise<string | null> => {
  const pathname = path.replace(/\.md$/u, "").replace(/\/+$/u, "") || "/";
  const page = pathname === "/index" ? ROUTES.HOME : pathname;
  if (!hasPage(page)) {
    return null;
  }

  const response = await twins.serve(
    new Request(absoluteUrl(page), { headers: { Accept: "text/markdown" } })
  );
  return response.ok ? response.text() : null;
};

const createServer = () => {
  const server = new McpServer(
    {
      name: MCP_SERVER.name,
      title: MCP_SERVER.title,
      version: MCP_SERVER.version,
    },
    {
      instructions:
        "Search first, then read the matching pages before making claims. These tools only read public pages.",
    }
  );

  server.registerTool(
    "search_site",
    {
      annotations: READ_ONLY,
      description:
        "Search projects, work experience, writing, crafts and shadcn/ui registry items on Aniket Pawar's site.",
      inputSchema: {
        limit: z
          .number()
          .int()
          .min(1)
          .max(SEARCH_LIMIT.MAX)
          .default(SEARCH_LIMIT.DEFAULT),
        query: z.string().trim().min(1).max(SEARCH_LIMIT.QUERY_LENGTH),
      },
      outputSchema: {
        results: z.array(
          z.object({
            description: z.string(),
            markdownUrl: z.string(),
            title: z.string(),
            type: z.string(),
            url: z.string(),
          })
        ),
      },
      title: "Search the site",
    },
    ({ limit, query }) => {
      const structuredContent = { results: searchSite(query, limit) };
      return {
        content: [{ text: JSON.stringify(structuredContent), type: "text" }],
        structuredContent,
      };
    }
  );

  server.registerTool(
    "read_page",
    {
      annotations: READ_ONLY,
      description: `Read a page on ${SITE.URL} as Markdown. Use a path from search_site, such as /experiences or /projects.`,
      inputSchema: {
        path: z.string().startsWith("/").max(SEARCH_LIMIT.QUERY_LENGTH),
      },
      title: "Read a page",
    },
    async ({ path }) => {
      const markdown = await readPage(path);
      if (markdown === null) {
        return {
          content: [
            {
              text: `No page exists at ${path}. Use search_site or ${absoluteUrl(ROUTES.LLMS)} to find one.`,
              type: "text",
            },
          ],
          isError: true,
        };
      }
      return { content: [{ text: markdown, type: "text" }] };
    }
  );

  return server;
};

export const POST = async (request: Request) => {
  // Stateless: every request gets its own server, so no session is stored.
  const transport = new WebStandardStreamableHTTPServerTransport({
    enableJsonResponse: true,
    sessionIdGenerator: undefined,
  });
  await createServer().connect(transport);
  const response = await transport.handleRequest(request);

  for (const [name, value] of Object.entries(CORS_HEADERS)) {
    response.headers.set(name, value);
  }
  return response;
};

export const OPTIONS = () =>
  new Response(null, { headers: CORS_HEADERS, status: 204 });
