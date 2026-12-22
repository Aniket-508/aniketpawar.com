export type SectionId =
  | "colophon"
  | "contact"
  | "crafts"
  | "experiences"
  | "favorites"
  | "guestbook"
  | "home"
  | "projects"
  | "registry"
  | "sponsors"
  | "stats"
  | "testimonials"
  | "uses"
  | "writing";

export type NavGroupId = "extras" | "work";

export interface NavItem {
  href: string;
  id: SectionId;
  label: string;
}

export interface NavGroup {
  id: NavGroupId;
  label: string;
  items: NavItem[];
}
