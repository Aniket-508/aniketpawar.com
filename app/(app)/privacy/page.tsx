import { Section } from "@/components/ui/section";
import { Title } from "@/components/ui/title";
import {
  PRIVACY_CONTACT,
  PRIVACY_INTRO,
  PRIVACY_SECTIONS,
} from "@/constants/contact-content";
import { LINK } from "@/constants/links";
import { ROUTES } from "@/constants/routes";
import { BreadcrumbJsonLd } from "@/seo/json-ld";
import { createMetadata } from "@/seo/metadata";

export const metadata = createMetadata({
  canonical: ROUTES.PRIVACY,
  description: PRIVACY_INTRO,
  title: "Privacy",
});

const PrivacyPage = () => (
  <>
    <BreadcrumbJsonLd
      items={[
        { name: "Home", path: ROUTES.HOME },
        { name: "Privacy", path: ROUTES.PRIVACY },
      ]}
    />
    <header className="animate-slide-in space-y-2 px-4 py-6">
      <Title className="text-xl font-medium italic">{"privacy."}</Title>
      <p className="text-muted-foreground text-sm">{PRIVACY_INTRO}</p>
    </header>
    <Section className="delay-100 flex flex-col gap-6 text-muted-foreground text-sm leading-relaxed">
      {PRIVACY_SECTIONS.map(({ title, body }) => (
        <div className="space-y-2" key={title}>
          <h2 className="font-semibold text-primary">{title}</h2>
          <p>{body}</p>
        </div>
      ))}
      <div className="space-y-2">
        <h2 className="font-semibold text-primary">Privacy requests</h2>
        <p>{PRIVACY_CONTACT}</p>
        <a className="underline" href={`mailto:${LINK.EMAIL}`}>
          {LINK.EMAIL}
        </a>
      </div>
    </Section>
  </>
);

export default PrivacyPage;
