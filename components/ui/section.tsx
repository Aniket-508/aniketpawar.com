import { cn } from "@/lib/utils";

const Section = ({ className, ...attr }: React.ComponentProps<"section">) => (
  <section
    className={cn(
      "animate-slide-in border-b border-transparent px-4 py-6 last:border-b-0 grid-mode:border-border",
      className
    )}
    {...attr}
  >
    {attr?.children}
  </section>
);

export { Section };
