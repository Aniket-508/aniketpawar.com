import Link from "next/link";

import { ContactSection } from "@/components/contact/section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { Section } from "@/components/ui/section";
import { Textarea } from "@/components/ui/textarea";
import { Title } from "@/components/ui/title";
import { CONTACT_DETAILS, CONTACT_INTRO } from "@/constants/contact-content";
import { LINK } from "@/constants/links";
import { ROUTES } from "@/constants/routes";
import { BreadcrumbJsonLd, contactBreadcrumbs } from "@/seo/json-ld";
import { createMetadata } from "@/seo/metadata";

export const metadata = createMetadata({
  canonical: ROUTES.CONTACT,
  description: "Get in touch with Aniket Pawar.",
  title: "Contact",
});

// WebMCP form attributes, which React's types do not include yet.
const CONTACT_TOOL = {
  email: { toolparamdescription: "Sender's email address, used for the reply" },
  form: {
    tooldescription:
      "Draft a message to Aniket about a role, a project or an open-source issue. The user reviews and sends it.",
    toolname: "contact_aniket",
  },
  message: { toolparamdescription: "Message to Aniket" },
  name: { toolparamdescription: "Sender's full name" },
};

const ContactPage = () => (
  <>
    <BreadcrumbJsonLd items={contactBreadcrumbs()} />
    <header className="animate-slide-in space-y-2 px-4 py-6">
      <Title className="text-xl font-medium italic">{"contact."}</Title>
      <p className="text-muted-foreground text-sm">{CONTACT_INTRO}</p>
    </header>
    <Section className="delay-100 flex flex-col gap-6">
      <form
        action={`https://formsubmit.co/${LINK.EMAIL}`}
        method="POST"
        className="flex flex-col gap-4"
        {...CONTACT_TOOL.form}
      >
        <div className="flex flex-col gap-4 md:flex-row">
          <Input
            type="text"
            name="name"
            placeholder="John Doe"
            required
            {...CONTACT_TOOL.name}
          />
          <Input
            type="email"
            name="email"
            placeholder="john@doe.com"
            required
            {...CONTACT_TOOL.email}
          />
        </div>
        <Textarea
          name="message"
          placeholder="Enter your message"
          required
          rows={6}
          {...CONTACT_TOOL.message}
        />
        <div className="flex items-center justify-between">
          <Button type="submit">Send message</Button>
          <span className="text-muted-foreground text-sm">
            {"or "}
            <Kbd>↵ Enter</Kbd>
            {" to send"}
          </span>
        </div>
      </form>
      <div className="space-y-3 text-muted-foreground text-sm leading-relaxed">
        {CONTACT_DETAILS.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p>
          You can also{" "}
          <a className="underline" href={`mailto:${LINK.EMAIL}`}>
            email me
          </a>
          {" or "}
          <a className="underline" href={LINK.CALENDLY}>
            book a call
          </a>
          . Read how I handle messages in my{" "}
          <Link className="underline" href={ROUTES.PRIVACY}>
            privacy policy
          </Link>
          .
        </p>
      </div>
    </Section>
    <ContactSection className="delay-200" />
  </>
);

export default ContactPage;
