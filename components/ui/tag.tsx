import { cn } from "@/lib/utils";

const Tag = ({ className, ...attr }: React.ComponentProps<"span">) => (
  <span className={cn("tech-tag cursor-default", className)} {...attr}>
    {attr?.children}
  </span>
);

export { Tag };
