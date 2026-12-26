import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";

/**
 * Resolves a site path, page URL or Markdown URL to its page path.
 * Leading slashes are collapsed so the result can never point at another host.
 */
export const toPagePath = (
  input: string,
  origin: string = SITE.URL
): string | null => {
  if (!URL.canParse(input, origin)) {
    return null;
  }

  const url = new URL(input, origin);
  if (url.origin !== origin && url.origin !== new URL(SITE.URL).origin) {
    return null;
  }

  const pathname = url.pathname
    .replace(/^\/+/u, "/")
    .replace(/\.md$/u, "")
    .replace(/\/+$/u, "");
  return pathname === "" || pathname === "/index" ? ROUTES.HOME : pathname;
};
