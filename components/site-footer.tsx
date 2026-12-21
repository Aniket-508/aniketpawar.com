import { getLastUpdated } from "@/lib/github/contributions";

const SiteFooter = () => (
  <footer className="mt-auto animate-slide-in delay-700 view-container border-t border-transparent px-4 grid-mode:border-border">
    <div className="flex items-center justify-between pt-3 pb-[calc(env(safe-area-inset-bottom,0)+0.75rem)]">
      <p className="text-muted-foreground text-xs">
        Last updated · {getLastUpdated()}
      </p>
      <p className="text-muted-foreground text-xs">
        &copy; {new Date().getFullYear()} <span>Aniket Pawar</span>
      </p>
    </div>
  </footer>
);

export { SiteFooter };
