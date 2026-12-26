import type { MetadataRoute } from "next";

import { ROUTES } from "@/constants/routes";
import { absoluteUrl } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      allow: "/",
      other: {
        Agentmap: absoluteUrl(ROUTES.AI_CATALOG),
        "Content-Signal": "search=yes, ai-input=yes, ai-train=yes",
      },
      userAgent: "*",
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
