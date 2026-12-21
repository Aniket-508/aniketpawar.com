import { IconLoader2 } from "@tabler/icons-react";

import { cn } from "@/lib/utils";

const Spinner = ({
  className,
  ...props
}: React.ComponentProps<typeof IconLoader2>) => (
  <IconLoader2
    aria-label="Loading"
    className={cn("size-4 animate-spin", className)}
    {...props}
  />
);

export { Spinner };
