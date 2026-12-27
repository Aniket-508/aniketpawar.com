import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { agentside } from "@usenotra/agentside";
import type { AgentsideConfig } from "@usenotra/agentside";

import { COLOPHON_ITEMS } from "@/constants/colophon";
import {
  CONTACT_DETAILS,
  CONTACT_INTRO,
  PRIVACY_CONTACT,
  PRIVACY_INTRO,
  PRIVACY_SECTIONS,
} from "@/constants/contact-content";
import { CONTACTS } from "@/constants/contacts";
import { DEVELOPER_GUIDES } from "@/constants/developer-guides";
import type { GuideName } from "@/constants/developer-guides";
import { EXPERIENCES } from "@/constants/experiences";
import { FAVORITES } from "@/constants/favorites";
import { HARDWARE_ITEMS } from "@/constants/hardware";
import { LINK } from "@/constants/links";
import { PROJECT_SOURCES } from "@/constants/projects";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";
import { SOFTWARE_META } from "@/constants/software-data";
import { TESTIMONIALS } from "@/constants/testimonials";
import { USER } from "@/constants/user";
import { getCraftBySlug, getCrafts, getCraftSlugs } from "@/lib/crafts";
import {
  getExperienceBySlug,
  getExperiences,
  getExperienceSlugs,
} from "@/lib/experiences";
import { formatCompactNumber, formatUsd } from "@/lib/format";
import { getSponsors } from "@/lib/github/sponsors";
import { getClarityInsights } from "@/lib/insights";
import {
  filterProjectsBySource,
  formatProjectDate,
  getFeaturedProjects,
  getProjectBySlug,
  getProjects,
  getProjectSlugs,
} from "@/lib/projects";
import {
  getRegistryEntries,
  getRegistryEntryBySlug,
  getRegistryEntrySlugs,
  REGISTRY_KINDS,
  registryInstallCommand,
  registryPromptText,
} from "@/lib/registry-items";
import type { RegistryKind } from "@/lib/registry-items";
import { getTokscaleInsights } from "@/lib/tokscale";
import {
  formatWritingDate,
  getWritingBySlug,
  getWritings,
  getWritingSlugs,
} from "@/lib/writings";

const FRONTMATTER_REGEX = /^---\r?\n[\s\S]*?\r?\n---\r?\n*/u;
const TECH_STACK_REGEX = /<TechStack\s+items=\{(\[[\s\S]*?\])\}\s*\/>/gu;
const HTML_TAG_REGEX = /<\/?[a-z][^>]*>/giu;
const STRING_LITERAL_REGEX = /"([^"]+)"|'([^']+)'/gu;
const CONTENT_DIR = path.join(process.cwd(), "content");

const stripHtml = (value: string): string =>
  value.replace(HTML_TAG_REGEX, "").trim();

const formatTechStackTag = (_match: string, rawArray: string): string => {
  const items: string[] = [];
  for (const match of rawArray.matchAll(STRING_LITERAL_REGEX)) {
    const item = match[1] ?? match[2];
    if (item) {
      items.push(item);
    }
  }
  return items.length > 0 ? items.map((item) => `- ${item}`).join("\n") : "";
};

const hasMdxFile = (
  collection: "crafts" | "experiences" | "projects" | "writing",
  slug: string
): boolean => existsSync(path.join(CONTENT_DIR, collection, `${slug}.mdx`));

const readMdxBody = async (
  collection: "crafts" | "developers" | "experiences" | "projects" | "writing",
  slug: string
): Promise<string | null> => {
  try {
    const filePath = path.join(CONTENT_DIR, collection, `${slug}.mdx`);
    const raw = await readFile(filePath, "utf-8");
    return raw
      .replace(FRONTMATTER_REGEX, "")
      .replace(TECH_STACK_REGEX, formatTechStackTag)
      .trim();
  } catch {
    return null;
  }
};

const renderGuide = async (name: GuideName) => {
  const { title, description } = DEVELOPER_GUIDES[name];
  const body = await readMdxBody("developers", name);
  return body ? [`# ${title}`, description, body].join("\n\n") : null;
};

const renderHomeMarkdown = (): string => {
  const featuredProjects = getFeaturedProjects();
  const crafts = getCrafts();
  const experiences = getExperiences().slice(0, 3);

  const lines: string[] = [
    `# ${SITE.NAME}`,
    "",
    `${USER.roles.join(" · ")} — ${USER.address.locality}, ${USER.address.country}`,
    "",
    `I'm a web connoisseur and founder building [Shadcn Labs](${LINK.SHADCN_LABS}) and [MotionVideo](${LINK.MOTIONVIDEO}). I care deeply about visual craft and obsess over building products that feel fast, polished, and human.`,
    "",
    `- Book a call: ${LINK.CALENDLY}`,
    `- Email: mailto:${LINK.EMAIL}`,
    `- GitHub: ${LINK.GITHUB}`,
    `- Resume: ${ROUTES.RESUME}`,
    `- [API documentation](${ROUTES.DEVELOPERS}.md)`,
    "",
    "## Featured Projects",
    "",
  ];

  for (const project of featuredProjects) {
    const url = project.links.website ?? project.links.github;
    const suffix = url ? ` (${url})` : "";
    lines.push(
      `- [${project.title}](${ROUTES.PROJECTS}/${project.slug}.md) — ${project.description}${suffix}`
    );
  }

  lines.push("", "## Crafts", "");
  for (const craft of crafts) {
    lines.push(
      `- [${craft.title}](${ROUTES.CRAFTS}/${craft.slug}.md) — ${craft.description}`
    );
  }

  lines.push("", "## Experience", "");
  for (const experience of experiences) {
    lines.push(
      `- [${experience.experienceTitle}, ${experience.experienceOrg.name}](${ROUTES.EXPERIENCES}/${experience.slug}.md) (${experience.experienceStatus.startAt} – ${experience.experienceStatus.endAt}) — ${experience.orgDescription}`
    );
  }

  lines.push("", "## Contact", "");
  for (const contact of CONTACTS) {
    lines.push(
      `- ${contact.title}: [${contact.link.display}](${contact.link.url})`
    );
  }

  return lines.join("\n");
};

const renderProjectsMarkdown = (): string => {
  const allProjects = getProjects();
  const lines: string[] = [
    "# projects.",
    "",
    "Tools, APIs, and products I have built or maintain.",
  ];

  for (const source of PROJECT_SOURCES) {
    const group = filterProjectsBySource(allProjects, source.value);
    if (group.length === 0) {
      continue;
    }

    lines.push("", `## ${source.label}`, "");
    for (const project of group) {
      const links: string[] = [];
      if (project.links.website) {
        links.push(`[Website](${project.links.website})`);
      }
      if (project.links.github) {
        links.push(`[GitHub](${project.links.github})`);
      }
      const linksSuffix = links.length > 0 ? ` — ${links.join(" · ")}` : "";
      const projectLabel = hasMdxFile("projects", project.slug)
        ? `[${project.title}](${ROUTES.PROJECTS}/${project.slug}.md)`
        : project.title;
      lines.push(
        `- ${projectLabel} (${project.category}, ${formatProjectDate(project.date)}) — ${project.description}${linksSuffix}`
      );
    }
  }

  return lines.join("\n");
};

const renderProjectDetailMarkdown = async (
  slug: string
): Promise<string | null> => {
  const project = getProjectBySlug(slug);
  if (!project) {
    return null;
  }

  const body = await readMdxBody("projects", project.slug);
  if (!body) {
    return null;
  }
  const lines: string[] = [
    `# ${project.title}`,
    "",
    project.description,
    "",
    `- Category: ${project.category}`,
    `- Date: ${formatProjectDate(project.date)}`,
  ];

  if (project.links.website) {
    lines.push(`- Website: ${project.links.website}`);
  }
  if (project.links.github) {
    lines.push(`- GitHub: ${project.links.github}`);
  }
  if (project.links.post) {
    lines.push(`- Post: ${project.links.post}`);
  }

  if (body) {
    lines.push("", body);
  }

  return lines.join("\n");
};

const renderCraftsMarkdown = (): string => {
  const lines: string[] = [
    "# crafts.",
    "",
    "UI experiments, motion studies, and interactive details.",
    "",
  ];

  for (const craft of getCrafts()) {
    lines.push(
      `- [${craft.title}](${ROUTES.CRAFTS}/${craft.slug}.md) (${craft.category}) — ${craft.description}`
    );
  }

  return lines.join("\n");
};

const renderCraftDetailMarkdown = async (
  slug: string
): Promise<string | null> => {
  const craft = getCraftBySlug(slug);
  if (!craft) {
    return null;
  }

  const body = await readMdxBody("crafts", craft.slug);
  const lines: string[] = [
    `# ${craft.title}`,
    "",
    craft.description,
    "",
    `- Category: ${craft.category}`,
  ];

  if (craft.links.preview) {
    lines.push(`- Preview: ${craft.links.preview}`);
  }

  if (body) {
    lines.push("", body);
  }

  return lines.join("\n");
};

const renderExperiencesMarkdown = (): string => {
  const lines: string[] = [
    "# experience.",
    "",
    "Companies and teams I have worked with.",
  ];

  for (const experience of getExperiences()) {
    lines.push(
      "",
      `## [${experience.experienceTitle}, ${experience.experienceOrg.name}](${ROUTES.EXPERIENCES}/${experience.slug}.md)`,
      "",
      `${experience.experienceStatus.startAt} – ${experience.experienceStatus.endAt} · ${experience.category}`,
      "",
      experience.orgDescription,
      ""
    );

    for (const point of experience.experienceDescription) {
      lines.push(`- ${stripHtml(point)}`);
    }

    if (experience.experienceTech.length > 0) {
      lines.push("", `Tech: ${experience.experienceTech.join(", ")}`);
    }
  }

  return lines.join("\n");
};

const renderExperienceDetailMarkdown = async (
  slug: string
): Promise<string | null> => {
  const experience = getExperienceBySlug(slug);
  if (!experience) {
    return null;
  }

  const heading = `${experience.experienceTitle}, ${experience.experienceOrg.name}`;
  const body = await readMdxBody("experiences", experience.slug);

  const lines: string[] = [
    `# ${heading}`,
    "",
    experience.orgDescription,
    "",
    `- Period: ${experience.experienceStatus.startAt} – ${experience.experienceStatus.endAt}`,
    `- Category: ${experience.category}`,
    `- Website: ${experience.experienceLinks.website}`,
  ];

  if (experience.experienceLinks.linkedin) {
    lines.push(`- LinkedIn: ${experience.experienceLinks.linkedin}`);
  }
  if (experience.experienceLinks.x) {
    lines.push(`- X: ${experience.experienceLinks.x}`);
  }

  lines.push("", "## Highlights", "");
  for (const point of experience.experienceDescription) {
    lines.push(`- ${stripHtml(point)}`);
  }

  if (body) {
    lines.push("", body);
  } else if (experience.experienceTech.length > 0) {
    lines.push(
      "",
      "## Tech stack",
      "",
      ...experience.experienceTech.map((tech) => `- ${tech}`)
    );
  }

  return lines.join("\n");
};

const renderWritingMarkdown = (): string => {
  const lines: string[] = [
    "# writing.",
    "",
    "Essays and notes on engineering, design, and craft.",
    "",
  ];

  for (const writing of getWritings()) {
    lines.push(
      `- [${writing.title}](${ROUTES.WRITING}/${writing.slug}.md) (${writing.category}, ${formatWritingDate(writing.date)}) — ${writing.description}`
    );
  }

  return lines.join("\n");
};

const renderWritingDetailMarkdown = async (
  slug: string
): Promise<string | null> => {
  const writing = getWritingBySlug(slug);
  if (!writing) {
    return null;
  }

  const body = await readMdxBody("writing", writing.slug);
  const lines: string[] = [
    `# ${writing.title}`,
    "",
    writing.description,
    "",
    `- Category: ${writing.category}`,
    `- Date: ${formatWritingDate(writing.date)}`,
  ];

  if (body) {
    lines.push("", body);
  }

  return lines.join("\n");
};

const renderRegistryIndexMarkdown = (kind: RegistryKind): string => {
  const config = REGISTRY_KINDS[kind];
  const entries = getRegistryEntries(kind);
  const lines: string[] = [`# ${config.heading}`, "", config.description, ""];

  for (const entry of entries) {
    lines.push(
      `- [${entry.title}](${config.route}/${entry.slug}.md) — ${entry.description}`
    );
  }

  return lines.join("\n");
};

const renderRegistryDetailMarkdown = (
  kind: RegistryKind,
  slug: string
): string | null => {
  const entry = getRegistryEntryBySlug(kind, slug);
  if (!entry) {
    return null;
  }

  const lines: string[] = [
    `# ${entry.title}`,
    "",
    entry.description,
    "",
    `- Type: ${REGISTRY_KINDS[kind].category}`,
    `- Category: ${entry.category}`,
    `- Registry JSON: /r/${entry.slug}.json`,
    "",
    "## Installation",
    "",
    "```bash",
    registryInstallCommand(entry.slug),
    "```",
    "",
    "## AI Prompt",
    "",
    `> ${registryPromptText(entry.slug)}`,
  ];

  if (entry.dependencies.length > 0) {
    lines.push(
      "",
      "## Dependencies",
      "",
      ...entry.dependencies.map((dep) => `- ${dep}`)
    );
  }

  return lines.join("\n");
};

const renderUsesMarkdown = (): string => {
  const lines: string[] = [
    "# uses.",
    "",
    "Hardware, software, and tools I use every day.",
    "",
    "## Hardware",
    "",
  ];

  for (const item of HARDWARE_ITEMS) {
    lines.push(`- [${item.title}](${item.href}) — ${item.description}`);
  }

  const byCategory = new Map<string, (typeof SOFTWARE_META)[number][]>();
  for (const item of SOFTWARE_META) {
    for (const category of item.categories) {
      const existing = byCategory.get(category) ?? [];
      existing.push(item);
      byCategory.set(category, existing);
    }
  }

  lines.push("", "## Software");
  for (const [category, items] of byCategory) {
    lines.push("", `### ${category}`, "");
    for (const item of items) {
      lines.push(`- [${item.title}](${item.href})`);
    }
  }

  return lines.join("\n");
};

const renderContactMarkdown = (): string => {
  const lines: string[] = [
    "# contact.",
    "",
    CONTACT_INTRO,
    "",
    ...CONTACT_DETAILS.flatMap((paragraph) => [paragraph, ""]),
    `[Privacy policy](${ROUTES.PRIVACY}.md)`,
    "",
    `- Email: mailto:${LINK.EMAIL}`,
    `- Book a call: ${LINK.CALENDLY}`,
    `- Resume: ${ROUTES.RESUME}`,
    `- vCard: ${ROUTES.VCARD}`,
    "",
    "## Socials",
    "",
  ];

  for (const contact of CONTACTS) {
    lines.push(
      `- ${contact.title}: [${contact.link.display}](${contact.link.url})`
    );
  }

  return lines.join("\n");
};

const renderPrivacyMarkdown = (): string =>
  [
    "# privacy.",
    PRIVACY_INTRO,
    ...PRIVACY_SECTIONS.flatMap(({ title, body }) => [`## ${title}`, body]),
    "## Privacy requests",
    PRIVACY_CONTACT,
    `[${LINK.EMAIL}](mailto:${LINK.EMAIL})`,
  ].join("\n\n");

const renderFavoritesMarkdown = (): string => {
  const lines: string[] = [
    "# favorites.",
    "",
    "Products, people, sites, fonts, and media I admire.",
    "",
  ];

  for (const item of FAVORITES) {
    lines.push(
      `- [${item.title}](${item.url}) (${item.category}) — ${item.description}`
    );
  }

  return lines.join("\n");
};

const renderTestimonialsMarkdown = (): string => {
  const lines: string[] = [
    "# testimonials.",
    "",
    "Kind words from people I have worked with.",
  ];

  for (const item of TESTIMONIALS) {
    lines.push(
      "",
      `> "${item.text}"`,
      "",
      `— **${item.author}**, ${item.role}`
    );
  }

  return lines.join("\n");
};

const renderColophonMarkdown = (): string => {
  const lines: string[] = [
    "# colophon.",
    "",
    "Technologies, tools, and design choices that power this site.",
  ];

  for (const group of COLOPHON_ITEMS) {
    lines.push("", `## ${group.category}`, "");
    for (const item of group.items) {
      lines.push(`- ${item}`);
    }
  }

  return lines.join("\n");
};

const renderSponsorsMarkdown = async (): Promise<string> => {
  const lines: string[] = [
    "# sponsors.",
    "",
    "Support my work and open-source projects.",
    "",
    `- Sponsor on GitHub: ${LINK.SPONSOR}`,
  ];

  const sponsors = await getSponsors().catch(() => []);
  if (sponsors.length > 0) {
    lines.push("", "## Current Sponsors", "");
    for (const sponsor of sponsors) {
      lines.push(
        `- [${sponsor.name} (@${sponsor.login})](${sponsor.websiteUrl ?? sponsor.url})`
      );
    }
  }

  return lines.join("\n");
};

const renderStatsMarkdown = async (): Promise<string> => {
  const lines: string[] = [
    "# stats.",
    "",
    "Metrics across my code, projects, socials, and this website.",
  ];

  const [clarity, tokscale] = await Promise.all([
    getClarityInsights().catch(() => null),
    getTokscaleInsights().catch(() => null),
  ]);

  if (clarity) {
    lines.push(
      "",
      "## Site Traffic",
      "",
      `Synced from [Microsoft Clarity](${LINK.CLARITY}) (${clarity.startDate} to ${clarity.endDate}).`,
      "",
      `- Unique Visitors: ${clarity.summary.uniqueVisitors.toLocaleString("en-US")}`,
      `- Sessions: ${clarity.summary.totalSessions.toLocaleString("en-US")}`,
      `- Pages / Session: ${clarity.summary.pagesPerSession.toFixed(2)}`,
      `- Top Country: ${clarity.topCountry}`
    );
  }

  if (tokscale) {
    const { stats, models, biggestDay } = tokscale;
    lines.push(
      "",
      "## AI Token Usage",
      "",
      `Synced from [Tokscale](${LINK.TOKSCALE}) (${tokscale.startDate} to ${tokscale.endDate}).`,
      "",
      `- Total Tokens: ${formatCompactNumber(stats.totalTokens)}`,
      `- Input Tokens: ${formatCompactNumber(stats.inputTokens)}`,
      `- Output Tokens: ${formatCompactNumber(stats.outputTokens)}`,
      `- Total Cost: ${formatUsd(stats.totalCost)}`,
      `- Active Days: ${stats.activeDays}`
    );
    if (biggestDay) {
      lines.push(
        `- Biggest Day: ${formatUsd(biggestDay.cost)} (${biggestDay.date})`
      );
    }
    if (models.length > 0) {
      lines.push("", "### Top Models", "");
      for (const model of models) {
        lines.push(
          `- **${model.model}**: ${formatCompactNumber(model.tokens)} tokens (${formatUsd(model.cost)})`
        );
      }
    }
  }

  lines.push(
    "",
    "## Links",
    "",
    `- Interactive Charts: ${SITE.URL}${ROUTES.STATS}`,
    `- GitHub: ${LINK.GITHUB}`,
    `- Projects: ${ROUTES.PROJECTS}.md`,
    `- Writing: ${ROUTES.WRITING}.md`
  );

  return lines.join("\n");
};

const renderAboutMarkdown = (): string => {
  const pod = EXPERIENCES.find((item) => item.slug === "pod");
  const harmoney = EXPERIENCES.find((item) => item.slug === "harmoney");
  const hirequotient = EXPERIENCES.find((item) => item.slug === "hirequotient");

  return [
    "# about.",
    "",
    "I'm Aniket Pawar, a frontend engineer based in Mumbai, India. I care deeply about visual craft and obsess over building products that feel fast, polished, and human.",
    "",
    pod
      ? `Most recently, I worked as a Senior Software Engineer at [${pod.experienceOrg.name}](${pod.experienceOrg.link}), rebuilding the marketing site, mobile bet tracker, Capacitor native apps, and V2 dashboard.`
      : "",
    "",
    harmoney
      ? `Before that, I worked as a Frontend Engineer at [${harmoney.experienceOrg.name}](${harmoney.experienceOrg.link}), where I built institutional-grade trading infrastructure — dashboards, real-time market data, and AI-assisted workflows.`
      : "",
    "",
    hirequotient
      ? `Previously, I was an SDE-2 at [${hirequotient.experienceOrg.name}](${hirequotient.experienceOrg.link}), where I built recruitment automation tools, React Native apps, and contributed to two ProductHunt launches.`
      : "",
    "",
    `I run [Shadcn Labs](${LINK.SHADCN_LABS}), an open-source organization committed to building technologies that push the limits of the [shadcn/ui](${LINK.SHADCN_UI}) ecosystem. I also maintain a [shadcn/ui component registry](${LINK.GITHUB_REPO}) with reusable, production-ready components.`,
    "",
    "## What I Do",
    "",
    "- Frontend engineering with React, Next.js, Vue.js, and TypeScript",
    "- Design system development and component library architecture",
    "- Open-source tooling for the shadcn/ui ecosystem",
    "- Performance optimization and developer experience improvement",
    "- UI/UX design with a focus on accessibility and craft",
    "",
    "## Tech Stack",
    "",
    "My primary tools include React, Next.js, TypeScript, Tailwind CSS, Vue.js, Nuxt.js, Node.js, and various cloud platforms (AWS, GCP, Vercel). I'm passionate about building design systems, micro-frontends, and performant web applications.",
    "",
    "## Get in Touch",
    "",
    `- Email: mailto:${LINK.EMAIL}`,
    `- Cal.com: ${LINK.CALENDLY}`,
    `- LinkedIn: ${LINK.LINKEDIN}`,
  ]
    .filter((line, index, arr) => !(line === "" && arr[index - 1] === ""))
    .join("\n");
};

const renderGuestbookMarkdown = (): string =>
  [
    "# guestbook.",
    "",
    "Leave a note or handwritten signature on the guestbook.",
    "",
    `- Sign the guestbook: ${SITE.URL}${ROUTES.GUESTBOOK}`,
    `- Signature wall: ${ROUTES.WALL}.md`,
  ].join("\n");

const renderWallMarkdown = (): string =>
  [
    "# wall.",
    "",
    "Interactive canvas wall of handwritten visitor signatures.",
    "",
    `- View the signature wall: ${SITE.URL}${ROUTES.WALL}`,
    `- Leave a signature: ${ROUTES.GUESTBOOK}.md`,
  ].join("\n");

const ALL_PATHS: string[] = [
  ROUTES.HOME,
  ROUTES.ABOUT,
  ROUTES.PROJECTS,
  ROUTES.EXPERIENCES,
  ROUTES.WRITING,
  ROUTES.CRAFTS,
  ROUTES.REGISTRY,
  ROUTES.COMPONENTS,
  ROUTES.BLOCKS,
  ROUTES.USES,
  ROUTES.CONTACT,
  ROUTES.PRIVACY,
  ROUTES.DEVELOPERS,
  ROUTES.MCP_DOCS,
  ROUTES.CLI,
  ROUTES.FAVORITES,
  ROUTES.GUESTBOOK,
  ROUTES.WALL,
  ROUTES.TESTIMONIALS,
  ROUTES.COLOPHON,
  ROUTES.SPONSORS,
  ROUTES.STATS,
  ...getProjectSlugs()
    .filter((slug) => hasMdxFile("projects", slug))
    .map((slug) => `${ROUTES.PROJECTS}/${slug}`),
  ...getExperienceSlugs()
    .filter((slug) => hasMdxFile("experiences", slug))
    .map((slug) => `${ROUTES.EXPERIENCES}/${slug}`),
  ...getWritingSlugs()
    .filter((slug) => hasMdxFile("writing", slug))
    .map((slug) => `${ROUTES.WRITING}/${slug}`),
  ...getCraftSlugs()
    .filter((slug) => hasMdxFile("crafts", slug))
    .map((slug) => `${ROUTES.CRAFTS}/${slug}`),
  ...getRegistryEntrySlugs("component").map(
    (slug) => `${ROUTES.COMPONENTS}/${slug}`
  ),
  ...getRegistryEntrySlugs("block").map((slug) => `${ROUTES.BLOCKS}/${slug}`),
];

export const hasPage = (pathname: string) => ALL_PATHS.includes(pathname);

export const agentsideConfig: AgentsideConfig = {
  llms: {
    description: SITE.DESCRIPTION.LONG,
    links: {
      Resources: [
        {
          description: "Downloadable PDF resume",
          title: "Resume",
          url: ROUTES.RESUME,
        },
        {
          description: "Contact vCard file",
          title: "vCard",
          url: ROUTES.VCARD,
        },
        {
          description: "shadcn/ui registry index JSON",
          title: "Registry JSON",
          url: ROUTES.REGISTRY_JSON,
        },
        {
          description:
            "Read-only MCP server with search_site and read_page (Streamable HTTP)",
          title: "MCP server",
          url: `${SITE.URL}${ROUTES.MCP}`,
        },
        {
          description:
            "OpenAPI description of the search and registry endpoints",
          title: "OpenAPI",
          url: ROUTES.OPENAPI,
        },
        {
          description:
            "Step-by-step skills for installing UI and researching Aniket's work",
          title: "Agent skills",
          url: ROUTES.AGENT_SKILLS,
        },
        {
          description: "Open-source repositories and activity",
          title: "GitHub",
          url: LINK.GITHUB,
        },
        {
          description: "Schedule a call with Aniket",
          title: "Book a call",
          url: LINK.CALENDLY,
        },
      ],
      "When to use this site": [
        {
          description:
            "Compare Aniket's roles, dates and React or TypeScript work with a job brief. GET the linked role pages for details.",
          title: "Assess frontend experience",
          url: `${SITE.URL}${ROUTES.EXPERIENCES}.md`,
        },
        {
          description:
            "Follow a project link to verify its purpose, source repository and demo. Request the page URL with Accept: text/markdown or GET its .md URL directly.",
          title: "Find a project",
          url: `${SITE.URL}${ROUTES.PROJECTS}.md`,
        },
        {
          description:
            "Follow the component or block list to an item's install command. GET /r/registry.json to inspect dependencies and files.",
          title: "Choose a shadcn/ui component or block",
          url: `${SITE.URL}${ROUTES.REGISTRY}.md`,
        },
        {
          description:
            "Use the published email or scheduling link when a user asks how to discuss a project or role.",
          title: "Contact Aniket",
          url: `${SITE.URL}${ROUTES.CONTACT}.md`,
        },
      ],
    },
    order: [
      ROUTES.HOME,
      ROUTES.ABOUT,
      ROUTES.PROJECTS,
      ROUTES.EXPERIENCES,
      ROUTES.WRITING,
      ROUTES.CRAFTS,
      ROUTES.REGISTRY,
      ROUTES.COMPONENTS,
      ROUTES.BLOCKS,
      ROUTES.USES,
      ROUTES.CONTACT,
      ROUTES.PRIVACY,
      ROUTES.DEVELOPERS,
      ROUTES.MCP_DOCS,
      ROUTES.CLI,
      ROUTES.FAVORITES,
      ROUTES.GUESTBOOK,
      ROUTES.WALL,
      ROUTES.TESTIMONIALS,
      ROUTES.COLOPHON,
      ROUTES.SPONSORS,
      ROUTES.STATS,
    ],
    paths: ALL_PATHS,
    sections: {
      [ROUTES.BLOCKS]: "UI Blocks",
      [ROUTES.COMPONENTS]: "UI Components",
      [ROUTES.CRAFTS]: "Crafts",
      [ROUTES.EXPERIENCES]: "Experience",
      [ROUTES.PROJECTS]: "Projects",
      [ROUTES.WRITING]: "Writing",
    },
    title: SITE.NAME,
  },
  notFound: `# 404 — Page not found

The requested page could not be found on Aniket Pawar's site.
Browse [llms.txt](${SITE.URL}${ROUTES.LLMS}) for available pages.
`,
  routes: {
    [ROUTES.HOME]: () => renderHomeMarkdown(),
    [ROUTES.ABOUT]: () => renderAboutMarkdown(),
    [ROUTES.PROJECTS]: () => renderProjectsMarkdown(),
    [`${ROUTES.PROJECTS}/[slug]`]: ({ params }) =>
      renderProjectDetailMarkdown(params.slug),
    [ROUTES.CRAFTS]: () => renderCraftsMarkdown(),
    [`${ROUTES.CRAFTS}/[slug]`]: ({ params }) =>
      renderCraftDetailMarkdown(params.slug),
    [ROUTES.EXPERIENCES]: () => renderExperiencesMarkdown(),
    [`${ROUTES.EXPERIENCES}/[slug]`]: ({ params }) =>
      renderExperienceDetailMarkdown(params.slug),
    [ROUTES.WRITING]: () => renderWritingMarkdown(),
    [`${ROUTES.WRITING}/[slug]`]: ({ params }) =>
      renderWritingDetailMarkdown(params.slug),
    [ROUTES.REGISTRY]: () =>
      [
        "# UI Registry",
        "",
        `- [Components](${ROUTES.COMPONENTS}.md)`,
        `- [Blocks](${ROUTES.BLOCKS}.md)`,
      ].join("\n"),
    [ROUTES.COMPONENTS]: () => renderRegistryIndexMarkdown("component"),
    [`${ROUTES.COMPONENTS}/[slug]`]: ({ params }) =>
      renderRegistryDetailMarkdown("component", params.slug),
    [ROUTES.BLOCKS]: () => renderRegistryIndexMarkdown("block"),
    [`${ROUTES.BLOCKS}/[slug]`]: ({ params }) =>
      renderRegistryDetailMarkdown("block", params.slug),
    [ROUTES.USES]: () => renderUsesMarkdown(),
    [ROUTES.CONTACT]: () => renderContactMarkdown(),
    [ROUTES.PRIVACY]: () => renderPrivacyMarkdown(),
    [ROUTES.DEVELOPERS]: () => renderGuide("api"),
    [ROUTES.MCP_DOCS]: () => renderGuide("mcp"),
    [ROUTES.CLI]: () => renderGuide("cli"),
    [ROUTES.FAVORITES]: () => renderFavoritesMarkdown(),
    [ROUTES.GUESTBOOK]: () => renderGuestbookMarkdown(),
    [ROUTES.WALL]: () => renderWallMarkdown(),
    [ROUTES.TESTIMONIALS]: () => renderTestimonialsMarkdown(),
    [ROUTES.COLOPHON]: () => renderColophonMarkdown(),
    [ROUTES.SPONSORS]: () => renderSponsorsMarkdown(),
    [ROUTES.STATS]: () => renderStatsMarkdown(),
  },
  siteUrl: SITE.URL,
  skip: ["/api", "/og", "/vcard", "/r"],
};

export const twins = agentside(agentsideConfig);
