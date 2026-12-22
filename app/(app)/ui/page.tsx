import { RegistrySection } from "@/components/registry/registry-index";
import { Title } from "@/components/ui/title";
import { ROUTES } from "@/constants/routes";
import { BreadcrumbJsonLd, registryBreadcrumbs } from "@/seo/json-ld";
import { createMetadata } from "@/seo/metadata";

const DESCRIPTION =
  "Preview UI components and blocks, then install them with the shadcn CLI.";

export const metadata = createMetadata({
  canonical: ROUTES.REGISTRY,
  description: DESCRIPTION,
  title: "UI Registry",
});

const RegistryPage = () => (
  <>
    <BreadcrumbJsonLd items={registryBreadcrumbs()} />
    <header className="animate-slide-in space-y-2 px-4 py-6">
      <Title className="text-xl font-medium italic">{"registry."}</Title>
      <p className="text-muted-foreground text-sm">{DESCRIPTION}</p>
    </header>
    <RegistrySection kind="component" showHeading />
    <RegistrySection kind="block" showHeading />
  </>
);

export default RegistryPage;
