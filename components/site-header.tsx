import { MainNav } from "@/components/main-nav";
import { NavItemGitHub } from "@/components/nav-item-github";
import { NavItemResume } from "@/components/nav-item-resume";
import { SiteSettings } from "@/components/site-settings";

const SiteHeader = () => (
  <header className="view-container animate-slide-in slide-in-from-top-10 relative flex items-center justify-between gap-1 px-4 pt-10 xs:gap-4">
    <MainNav />

    <div className="flex items-center gap-0.5">
      <NavItemGitHub />
      <NavItemResume />
      <SiteSettings />
    </div>
  </header>
);

export { SiteHeader };
