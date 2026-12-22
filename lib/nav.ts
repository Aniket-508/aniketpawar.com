import { ROUTES } from "@/constants/routes";
import { NAV_GROUPS, NAV_STANDALONE } from "@/constants/site";
import type { NavItem, SectionId } from "@/types/nav";

const SECTION_ROUTES: Pick<NavItem, "href" | "id">[] = [
  ...NAV_STANDALONE,
  ...NAV_GROUPS.flatMap((group) => group.items),
  { href: ROUTES.COMPONENTS, id: "registry" },
  { href: ROUTES.BLOCKS, id: "registry" },
];

export const isNavGroupActive = (
  items: NavItem[],
  activeSection: SectionId | null
): boolean => items.some((item) => item.id === activeSection);

export const getActiveSection = (pathname: string): SectionId | null => {
  for (const { id, href } of SECTION_ROUTES) {
    if (pathname === href || pathname.startsWith(`${href}/`)) {
      return id;
    }
  }

  return null;
};

export const getHomeNavItem = (): NavItem =>
  NAV_STANDALONE.find((item) => item.id === "home") ?? {
    href: ROUTES.HOME,
    id: "home",
    label: "home",
  };
