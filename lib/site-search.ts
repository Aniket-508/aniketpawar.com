import { SEARCH_LIMIT } from "@/constants/agent-discovery";
import { DEVELOPER_GUIDES } from "@/constants/developer-guides";
import { ROUTES } from "@/constants/routes";
import { hasPage } from "@/lib/agentside";
import { getCrafts } from "@/lib/crafts";
import { getExperiences } from "@/lib/experiences";
import { getProjects } from "@/lib/projects";
import { getRegistryEntries, registryEntryHref } from "@/lib/registry-items";
import { absoluteUrl } from "@/lib/utils";
import { getWritings } from "@/lib/writings";

type SearchResultType =
  | "block"
  | "component"
  | "craft"
  | "experience"
  | "page"
  | "project"
  | "writing";

interface SearchEntry {
  description: string;
  keywords: string;
  path: string;
  title: string;
  type: SearchResultType;
}

export interface SearchResult {
  description: string;
  markdownUrl: string;
  title: string;
  type: SearchResultType;
  url: string;
}

const PAGES: SearchEntry[] = [
  ...Object.values(DEVELOPER_GUIDES).map((guide) => ({
    ...guide,
    keywords: "developer docs",
    type: "page" as const,
  })),
  {
    description: "Background, skills and tech stack.",
    keywords: "about bio skills react next.js typescript vue",
    path: ROUTES.ABOUT,
    title: "About Aniket Pawar",
    type: "page",
  },
  {
    description: "Email, scheduling link and social profiles.",
    keywords: "contact email hire call cal.com linkedin role",
    path: ROUTES.CONTACT,
    title: "Contact",
    type: "page",
  },
  {
    description: "Software, hardware and tools in daily use.",
    keywords: "uses stack setup hardware software tools",
    path: ROUTES.USES,
    title: "Uses",
    type: "page",
  },
  {
    description: "What people say about working with Aniket.",
    keywords: "testimonials recommendations references",
    path: ROUTES.TESTIMONIALS,
    title: "Testimonials",
    type: "page",
  },
  {
    description: "How the site handles messages, signatures and analytics.",
    keywords: "privacy data policy",
    path: ROUTES.PRIVACY,
    title: "Privacy",
    type: "page",
  },
];

const ENTRIES: SearchEntry[] = [
  ...PAGES,
  ...getProjects().map((project) => ({
    description: project.description,
    keywords: `project ${project.category} ${project.source}`,
    path: `${ROUTES.PROJECTS}/${project.slug}`,
    title: project.title,
    type: "project" as const,
  })),
  ...getExperiences().map((experience) => ({
    description: experience.orgDescription,
    keywords: [
      "experience",
      experience.category,
      ...experience.experienceTech,
      ...experience.experienceDescription,
    ].join(" "),
    path: `${ROUTES.EXPERIENCES}/${experience.slug}`,
    title: `${experience.experienceTitle}, ${experience.experienceOrg.name}`,
    type: "experience" as const,
  })),
  ...getWritings().map((writing) => ({
    description: writing.description,
    keywords: `writing article ${writing.category}`,
    path: `${ROUTES.WRITING}/${writing.slug}`,
    title: writing.title,
    type: "writing" as const,
  })),
  ...getCrafts().map((craft) => ({
    description: craft.description,
    keywords: `craft experiment ${craft.category}`,
    path: `${ROUTES.CRAFTS}/${craft.slug}`,
    title: craft.title,
    type: "craft" as const,
  })),
  ...(["component", "block"] as const).flatMap((kind) =>
    getRegistryEntries(kind).map((entry) => ({
      description: entry.description,
      keywords: `registry shadcn ui ${kind} ${entry.category} ${entry.dependencies.join(" ")}`,
      path: registryEntryHref(entry),
      title: entry.title,
      type: kind,
    }))
  ),
].filter((entry) => hasPage(entry.path));

const WEIGHTS = { description: 2, keywords: 1, title: 4 } as const;

const scoreEntry = (entry: SearchEntry, terms: string[]): number => {
  let score = 0;
  for (const term of terms) {
    for (const field of ["title", "description", "keywords"] as const) {
      if (entry[field].toLowerCase().includes(term)) {
        score += WEIGHTS[field];
      }
    }
  }
  return score;
};

export const searchSite = (
  query: string,
  limit: number = SEARCH_LIMIT.DEFAULT
): SearchResult[] => {
  const terms = query.toLowerCase().split(/\s+/u).filter(Boolean);

  return ENTRIES.map((entry) => ({ entry, score: scoreEntry(entry, terms) }))
    .filter(({ score }) => score > 0)
    .toSorted((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ entry }) => ({
      description: entry.description,
      markdownUrl: absoluteUrl(`${entry.path}.md`),
      title: entry.title,
      type: entry.type,
      url: absoluteUrl(entry.path),
    }));
};
