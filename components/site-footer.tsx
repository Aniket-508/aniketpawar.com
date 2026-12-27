import Link from "next/link";

import { ROUTES } from "@/constants/routes";
import { getLastUpdated } from "@/lib/github/contributions";

const SiteFooter = () => (
  <footer className="mt-auto animate-slide-in delay-700 view-container border-t border-transparent px-4 grid-mode:border-border">
    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 pb-[calc(env(safe-area-inset-bottom,0)+0.75rem)]">
      <p className="text-muted-foreground text-xs">
        Last updated · {getLastUpdated()}
      </p>
      <Link
        className="text-muted-foreground text-xs hover:underline"
        href={ROUTES.DEVELOPERS}
      >
        API docs
      </Link>
      <p className="text-muted-foreground text-xs">
        &copy; {new Date().getFullYear()} <span>Aniket Pawar</span>
      </p>
    </div>
  </footer>
);

export { SiteFooter };
