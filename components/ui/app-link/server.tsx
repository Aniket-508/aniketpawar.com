import { glimpse } from "@/components/ui/glimpse/server";

import { AppLink } from ".";
import type { AppLinkProps } from ".";

interface AppLinkWithPreviewProps extends Omit<AppLinkProps, "preview"> {
  fetchPreview?: boolean;
}

const AppLinkWithPreview = async ({
  fetchPreview = true,
  href,
  ...props
}: AppLinkWithPreviewProps) => {
  const data = fetchPreview && href ? await glimpse(href as string) : null;

  return <AppLink href={href} external preview={data} {...props} />;
};

export { AppLinkWithPreview, type AppLinkWithPreviewProps };
