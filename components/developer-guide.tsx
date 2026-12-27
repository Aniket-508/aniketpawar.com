import { developers } from "content/developers";
import type { ReactNode } from "react";

import { MdxBody } from "@/components/mdx-body";
import { Title } from "@/components/ui/title";
import { DEVELOPER_GUIDES } from "@/constants/developer-guides";
import type { GuideName } from "@/constants/developer-guides";
import { ROUTES } from "@/constants/routes";
import { BreadcrumbJsonLd } from "@/seo/json-ld";
import { createMetadata } from "@/seo/metadata";

export const guideMetadata = (name: GuideName) => {
  const { description, path, title } = DEVELOPER_GUIDES[name];
  return createMetadata({ canonical: path, description, title });
};

export const DeveloperGuide = ({
  name,
  children,
}: {
  name: GuideName;
  children?: ReactNode;
}) => {
  const { description, path, title } = DEVELOPER_GUIDES[name];
  const entry = developers
    .list()
    .find(({ compiled }) => compiled.frontmatter.slug === name);
  if (!entry) {
    throw new Error(`Missing developer guide: ${name}`);
  }
  return (
    <article className="space-y-5 px-4 py-6">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: ROUTES.HOME },
          { name: title, path },
        ]}
      />
      <header className="animate-slide-in space-y-2">
        <Title className="text-xl font-medium italic">{title}</Title>
        <p className="text-muted-foreground text-sm">{description}</p>
      </header>
      {children}
      <MdxBody Content={entry.compiled.default} />
    </article>
  );
};
