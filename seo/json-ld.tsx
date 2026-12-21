import { LINK } from "@/constants/links";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";
import type { RegistryKind } from "@/lib/registry-items";
import { REGISTRY_KINDS } from "@/lib/registry-items";
import { absoluteUrl } from "@/lib/utils";
import { getOgImageUrl } from "@/seo/metadata";

const JsonLdScript = ({ data }: { data: Record<string, unknown> }) => (
  <script
    // eslint-disable-next-line react/no-danger
    dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    type="application/ld+json"
  />
);

const WebsiteJsonLd = () => {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    description: SITE.DESCRIPTION.SHORT,
    inLanguage: "en-US",
    name: SITE.NAME,
    potentialAction: {
      "@type": "SearchAction",
      "query-input": "required name=search_term_string",
      target: {
        "@type": "EntryPoint",
        urlTemplate: absoluteUrl(`?search={search_term_string}`),
      },
    },
    url: SITE.URL,
  };

  return <JsonLdScript data={jsonLd} />;
};

const OrganizationJsonLd = () => {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    address: {
      "@type": "PostalAddress",
      addressCountry: "IN",
      addressLocality: "Mumbai",
      addressRegion: "Maharashtra",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "personal",
      email: LINK.EMAIL,
      url: `${SITE.URL}/contact`,
    },
    description: SITE.DESCRIPTION.LONG,
    founder: {
      "@type": "Person",
      name: SITE.AUTHOR.NAME,
      url: SITE.URL,
    },
    jobTitle: "Frontend Engineer",
    logo: getOgImageUrl(),
    name: SITE.NAME,
    sameAs: [
      LINK.GITHUB,
      LINK.TWITTER,
      LINK.LINKEDIN,
      LINK.YOUTUBE,
      LINK.BLUESKY,
    ],
    url: SITE.URL,
  };

  return <JsonLdScript data={jsonLd} />;
};

const FAQJsonLd = () => {
  const faqs = [
    {
      answer: SITE.DESCRIPTION.LONG,
      question: "Who is Aniket Pawar?",
    },
    {
      answer:
        "Specializing in Frontend Engineering and Product Design, building high-fidelity, design-led digital products using React, Next.js, and modern web technologies.",
      question: "What are Aniket's areas of expertise?",
    },
    {
      answer: `You can reach out to Aniket via his social profiles on LinkedIn and GitHub, or visit his website at ${SITE.URL}.`,
      question: "How can I contact Aniket?",
    },
    {
      answer: "Aniket is a software engineer based in India.",
      question: "Where is Aniket based?",
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
      name: faq.question,
    })),
  };

  return <JsonLdScript data={jsonLd} />;
};

interface BreadcrumbItem {
  name: string;
  path: string;
}

const normalizeBreadcrumbPath = (path: string): string => {
  if (path === ROUTES.HOME) {
    return ROUTES.HOME;
  }

  return path.startsWith("/") ? path : `${ROUTES.HOME}${path}`;
};

const HOME_BREADCRUMB: BreadcrumbItem = { name: "Home", path: ROUTES.HOME };

const contactBreadcrumbs = (current?: BreadcrumbItem): BreadcrumbItem[] => [
  HOME_BREADCRUMB,
  { name: "Contact", path: ROUTES.CONTACT },
  ...(current ? [current] : []),
];

const projectsBreadcrumbs = (current?: BreadcrumbItem): BreadcrumbItem[] => [
  HOME_BREADCRUMB,
  { name: "Projects", path: ROUTES.PROJECTS },
  ...(current ? [current] : []),
];

const craftsBreadcrumbs = (current?: BreadcrumbItem): BreadcrumbItem[] => [
  HOME_BREADCRUMB,
  { name: "Crafts", path: ROUTES.CRAFTS },
  ...(current ? [current] : []),
];

const experiencesBreadcrumbs = (current?: BreadcrumbItem): BreadcrumbItem[] => [
  HOME_BREADCRUMB,
  { name: "Experience", path: ROUTES.EXPERIENCES },
  ...(current ? [current] : []),
];

const favoritesBreadcrumbs = (current?: BreadcrumbItem): BreadcrumbItem[] => [
  HOME_BREADCRUMB,
  { name: "Favorites", path: ROUTES.FAVORITES },
  ...(current ? [current] : []),
];

const sponsorsBreadcrumbs = (current?: BreadcrumbItem): BreadcrumbItem[] => [
  HOME_BREADCRUMB,
  { name: "Sponsors", path: ROUTES.SPONSORS },
  ...(current ? [current] : []),
];

const writingBreadcrumbs = (current?: BreadcrumbItem): BreadcrumbItem[] => [
  HOME_BREADCRUMB,
  { name: "Writing", path: ROUTES.WRITING },
  ...(current ? [current] : []),
];

const colophonBreadcrumbs = (current?: BreadcrumbItem): BreadcrumbItem[] => [
  HOME_BREADCRUMB,
  { name: "Colophon", path: ROUTES.COLOPHON },
  ...(current ? [current] : []),
];

const testimonialsBreadcrumbs = (
  current?: BreadcrumbItem
): BreadcrumbItem[] => [
  HOME_BREADCRUMB,
  { name: "Testimonials", path: ROUTES.TESTIMONIALS },
  ...(current ? [current] : []),
];

const registryBreadcrumbs = (
  kind: RegistryKind,
  current?: BreadcrumbItem
): BreadcrumbItem[] => [
  HOME_BREADCRUMB,
  { name: REGISTRY_KINDS[kind].label, path: REGISTRY_KINDS[kind].route },
  ...(current ? [current] : []),
];

const usesBreadcrumbs = (current?: BreadcrumbItem): BreadcrumbItem[] => [
  HOME_BREADCRUMB,
  { name: "Uses", path: ROUTES.USES },
  ...(current ? [current] : []),
];

const BreadcrumbJsonLd = ({ items }: { items: BreadcrumbItem[] }) => {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      item: absoluteUrl(`${normalizeBreadcrumbPath(item.path)}`),
      name: item.name,
      position: index + 1,
    })),
  };

  return <JsonLdScript data={jsonLd} />;
};

const JsonLdScripts = () => (
  <>
    <WebsiteJsonLd />
    <OrganizationJsonLd />
    <FAQJsonLd />
  </>
);

export {
  BreadcrumbJsonLd,
  colophonBreadcrumbs,
  contactBreadcrumbs,
  craftsBreadcrumbs,
  experiencesBreadcrumbs,
  favoritesBreadcrumbs,
  JsonLdScripts,
  projectsBreadcrumbs,
  registryBreadcrumbs,
  sponsorsBreadcrumbs,
  testimonialsBreadcrumbs,
  usesBreadcrumbs,
  writingBreadcrumbs,
  WebsiteJsonLd,
  OrganizationJsonLd,
  FAQJsonLd,
};
export type { BreadcrumbItem };
