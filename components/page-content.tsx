import { cn } from "@/lib/utils";

const PageContent = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => (
  <div
    className={cn(
      "border-y border-transparent grid-mode:border-border [&>header]:border-b [&>header]:border-transparent grid-mode:[&>header]:border-border",
      className
    )}
  >
    {children}
  </div>
);

export { PageContent };
