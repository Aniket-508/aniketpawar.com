"use client";

import {
  IconBook,
  IconBriefcase,
  IconBuilding,
  IconChartBar,
  IconComponents,
  IconDevices,
  IconFolder,
  IconHeart,
  IconInfoCircle,
  IconLayoutGrid,
  IconMail,
  IconPalette,
  IconPencil,
  IconQuote,
  IconStar,
} from "@tabler/icons-react";
import type { TablerIcon } from "@tabler/icons-react";
import { usePathname } from "next/navigation";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { ROUTES } from "@/constants/routes";
import { NAV_GROUPS } from "@/constants/site";
import { getActiveSection, getHomeNavItem, isNavGroupActive } from "@/lib/nav";
import { cn } from "@/lib/utils";
import type { NavGroup, NavGroupId, SectionId } from "@/types/nav";

const homeItem = getHomeNavItem();

const findGroup = (id: NavGroupId, label: string): NavGroup =>
  NAV_GROUPS.find((group) => group.id === id) ?? { id, items: [], label };

const workGroup = findGroup("work", "work");
const extrasGroup = findGroup("extras", "extras");

const groupIcons = { extras: IconLayoutGrid, work: IconBriefcase };
const itemIcons: Partial<Record<SectionId, TablerIcon>> = {
  colophon: IconInfoCircle,
  crafts: IconPalette,
  experiences: IconBuilding,
  favorites: IconStar,
  guestbook: IconBook,
  projects: IconFolder,
  registry: IconComponents,
  sponsors: IconHeart,
  stats: IconChartBar,
  testimonials: IconQuote,
  uses: IconDevices,
  writing: IconPencil,
};

const navLinkClass = (active: boolean) =>
  cn(
    "text-sm transition-colors",
    active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
  );

interface NavGroupLinksProps {
  group: NavGroup;
  activeSection: SectionId | null;
}

const NavGroupLinks = ({ activeSection, group }: NavGroupLinksProps) =>
  group.items.map((item) => {
    const Icon = itemIcons[item.id];
    return (
      <NavigationMenuLink
        className={cn(navLinkClass(item.id === activeSection), "py-1.5")}
        href={item.href}
        key={item.id}
      >
        {Icon && <Icon aria-hidden="true" />}
        {item.label}
      </NavigationMenuLink>
    );
  });

const NavGroupMenu = ({
  activeSection,
  group,
  triggerClassName,
}: NavGroupLinksProps & { triggerClassName?: string }) => {
  const Icon = groupIcons[group.id];
  return (
    <NavigationMenuItem>
      <NavigationMenuTrigger
        className={cn(
          navLinkClass(isNavGroupActive(group.items, activeSection)),
          "max-xs:px-1",
          triggerClassName
        )}
      >
        <Icon
          className="mr-1.5 size-4 max-xs:mr-1 max-xs:size-3.5"
          aria-hidden="true"
        />
        {group.label}
      </NavigationMenuTrigger>
      <NavigationMenuContent>
        <div className="flex flex-col p-1 w-fit">
          <NavGroupLinks activeSection={activeSection} group={group} />
        </div>
      </NavigationMenuContent>
    </NavigationMenuItem>
  );
};

const MainNav = () => {
  const pathname = usePathname();
  const activeSection = getActiveSection(pathname);

  return (
    <div className="flex items-center">
      <nav className="flex items-center">
        <NavigationMenu>
          <NavigationMenuList>
            {/* Home — always visible */}
            <NavigationMenuItem>
              <NavigationMenuLink
                className={cn(
                  navLinkClass(homeItem.id === activeSection),
                  "-ml-2.5 max-xs:pr-1"
                )}
                href={homeItem.href}
              >
                {homeItem.label}
              </NavigationMenuLink>
            </NavigationMenuItem>

            <NavGroupMenu activeSection={activeSection} group={workGroup} />

            {/* Extras — trigger on sm+, inside more on mobile/tablet */}
            <NavGroupMenu
              activeSection={activeSection}
              group={extrasGroup}
              triggerClassName="hidden sm:inline-flex"
            />

            {/* Contact — visible on sm+ */}
            <NavigationMenuItem>
              <NavigationMenuLink
                className={cn(
                  navLinkClass(activeSection === "contact"),
                  "hidden sm:inline-flex"
                )}
                href={ROUTES.CONTACT}
              >
                contact
              </NavigationMenuLink>
            </NavigationMenuItem>

            {/* More — visible below sm, contains extras/contact */}
            <NavigationMenuItem>
              <NavigationMenuTrigger
                className={cn(
                  navLinkClass(
                    activeSection === "contact" ||
                      isNavGroupActive(extrasGroup.items, activeSection)
                  ),
                  "max-xs:px-1 sm:hidden"
                )}
              >
                <IconLayoutGrid
                  className="mr-1.5 size-4 max-xs:mr-1 max-xs:size-3.5"
                  aria-hidden="true"
                />
                more
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <div className="flex flex-col p-1 w-fit">
                  <span className="px-1.5 py-1 text-xs font-medium text-muted-foreground">
                    {extrasGroup.label}
                  </span>
                  <NavGroupLinks
                    activeSection={activeSection}
                    group={extrasGroup}
                  />
                  <div className="-mx-1 my-1 h-px bg-border" />
                  <NavigationMenuLink
                    className={cn(
                      navLinkClass(activeSection === "contact"),
                      "py-1.5"
                    )}
                    href={ROUTES.CONTACT}
                  >
                    <IconMail aria-hidden="true" />
                    contact
                  </NavigationMenuLink>
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </nav>
    </div>
  );
};

export { MainNav };
