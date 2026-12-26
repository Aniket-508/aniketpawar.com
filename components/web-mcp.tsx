"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { SEARCH_LIMIT } from "@/constants/agent-discovery";
import { ROUTES } from "@/constants/routes";
import { toPagePath } from "@/lib/page-path";

interface AgentTool {
  description: string;
  execute: (input: Record<string, unknown>) => Promise<unknown>;
  inputSchema: object;
  name: string;
  outputSchema: object;
  readOnly: boolean;
  title: string;
}

interface ToolRegistry {
  registerTool: (
    tool: object,
    options: { signal: AbortSignal }
  ) => Promise<void> | void;
}

const PATH_SCHEMA = {
  properties: {
    path: {
      description: "Site path such as /projects, or a URL from search_site",
      type: "string",
    },
  },
  required: ["path"],
  type: "object",
};

const toPathname = (path: unknown) => {
  const pathname = toPagePath(String(path), window.location.origin);
  if (pathname === null) {
    throw new Error("Pass a path on this site.");
  }
  return pathname;
};

const fetchOk = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`${url} returned HTTP ${response.status}.`);
  }
  return response;
};

const readPage = async (pathname: string) => {
  const response = await fetchOk(
    pathname === ROUTES.HOME ? "/index.md" : `${pathname}.md`
  );
  return response.text();
};

const createTools = (navigate: (path: string) => void): AgentTool[] => [
  {
    description:
      "Search Aniket Pawar's projects, work experience, writing, crafts and shadcn/ui registry items.",
    execute: async ({ query }) => {
      const params = new URLSearchParams({ q: String(query) });
      const response = await fetchOk(`${ROUTES.API_SEARCH}?${params}`);
      return response.json();
    },
    inputSchema: {
      properties: {
        query: {
          description: "Search terms, such as a technology or project name",
          maxLength: SEARCH_LIMIT.QUERY_LENGTH,
          minLength: 1,
          type: "string",
        },
      },
      required: ["query"],
      type: "object",
    },
    name: "search_site",
    outputSchema: {
      properties: { results: { items: { type: "object" }, type: "array" } },
      required: ["results"],
      type: "object",
    },
    readOnly: true,
    title: "Search the site",
  },
  {
    description:
      "Read a page on this site as Markdown without leaving the current page.",
    execute: async ({ path }) => ({
      markdown: await readPage(toPathname(path)),
    }),
    inputSchema: PATH_SCHEMA,
    name: "read_page",
    outputSchema: {
      properties: { markdown: { type: "string" } },
      required: ["markdown"],
      type: "object",
    },
    readOnly: true,
    title: "Read a page",
  },
  {
    description: "Open a page on this site in the current tab.",
    execute: async ({ path }) => {
      const pathname = toPathname(path);
      await readPage(pathname);
      navigate(pathname);
      return { opened: pathname };
    },
    inputSchema: PATH_SCHEMA,
    name: "open_page",
    outputSchema: {
      properties: { opened: { type: "string" } },
      required: ["opened"],
      type: "object",
    },
    readOnly: false,
    title: "Open a page",
  },
];

const registerTool = async (tool: AgentTool, signal: AbortSignal) => {
  const { toolManager } = window as Window & { toolManager?: ToolRegistry };
  const { modelContext } = document as Document & {
    modelContext?: ToolRegistry;
  };
  const { description, execute, inputSchema, name, outputSchema, title } = tool;

  try {
    if (toolManager) {
      await toolManager.registerTool(
        {
          execute,
          name,
          naturalLanguageProperties: {
            annotations: { effectHint: tool.readOnly ? "none" : "modifies" },
            description,
            inputSchema,
            outputSchema,
            title,
          },
        },
        { signal }
      );
      return;
    }

    await modelContext?.registerTool(
      {
        annotations: { readOnlyHint: tool.readOnly },
        description,
        execute,
        inputSchema,
        name,
        title,
      },
      { signal }
    );
  } catch (error) {
    if (!signal.aborted) {
      reportError(error);
    }
  }
};

const WebMcp = () => {
  const router = useRouter();

  useEffect(() => {
    const controller = new AbortController();
    for (const tool of createTools((path) => router.push(path))) {
      void registerTool(tool, controller.signal);
    }
    return () => controller.abort();
  }, [router]);

  return null;
};

export { WebMcp };
