import Link from "next/link";

import { RegistryPreview } from "@/components/registry/registry-preview";
import { Section } from "@/components/ui/section";
import { Title } from "@/components/ui/title";
import {
  getRegistryEntries,
  REGISTRY_KINDS,
  registryEntryHref,
} from "@/lib/registry-items";
import type { RegistryKind } from "@/lib/registry-items";
import { BreadcrumbJsonLd, registryBreadcrumbs } from "@/seo/json-ld";

const RegistrySection = ({
  kind,
  showHeading = false,
}: {
  kind: RegistryKind;
  showHeading?: boolean;
}) => {
  const config = REGISTRY_KINDS[kind];
  const entries = getRegistryEntries(kind);

  return (
    <Section className="delay-100 flex flex-col">
      {showHeading && (
        <Title
          className="font-medium italic"
          render={
            <h2>
              <Link
                href={config.route}
                className="hover:underline underline-offset-4"
              >
                {config.heading}
              </Link>
            </h2>
          }
        />
      )}
      {entries.length === 0 ? (
        <p className="text-muted-foreground py-4 text-sm">
          {config.emptyState}
        </p>
      ) : (
        <div className="group grid grid-cols-1">
          {entries.map((entry) => (
            <div
              className="py-4 w-full transition-[border-color,opacity] duration-50 group-hover:not-hover:not-focus-within:opacity-30 flex flex-col items-start gap-1"
              key={entry.slug}
            >
              <div className="w-full rounded-md border p-1">
                <RegistryPreview slug={entry.slug} />
              </div>
              <div className="flex items-center justify-between w-full">
                <Title
                  className="font-sans text-base font-normal flex-1"
                  render={
                    <Link
                      href={registryEntryHref(entry)}
                      className="hover:underline underline-offset-4"
                    >
                      {entry.title}
                    </Link>
                  }
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </Section>
  );
};

const RegistryIndex = ({ kind }: { kind: RegistryKind }) => {
  const config = REGISTRY_KINDS[kind];

  return (
    <>
      <BreadcrumbJsonLd items={registryBreadcrumbs(kind)} />
      <header className="animate-slide-in space-y-2 px-4 py-6">
        <Title className="text-xl font-medium italic">{config.heading}</Title>
        <p className="text-muted-foreground text-sm">{config.description}</p>
      </header>
      <RegistrySection kind={kind} />
    </>
  );
};

export { RegistryIndex, RegistrySection };
