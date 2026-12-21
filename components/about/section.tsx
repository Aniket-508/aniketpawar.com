import { IconCalendarEvent, IconMail } from "@tabler/icons-react";

import { IntroSection } from "@/components/about/intro-section";
import { Icons } from "@/components/icons";
import { AppLink } from "@/components/ui/app-link";
import { Button } from "@/components/ui/button";
import { prefetchGlimpses } from "@/components/ui/glimpse/server";
import { LINK } from "@/constants/links";

const AboutSection = async () => {
  const previews = await prefetchGlimpses([LINK.SHADCN_LABS, LINK.MOTIONVIDEO]);

  return (
    <IntroSection>
      <div className="prose text-muted-foreground prose-p:my-2 dark:prose-invert max-w-full text-sm leading-6 font-normal">
        <p>
          I'm a web connoisseur and founder building{" "}
          <AppLink
            eventName="external_link_click"
            eventProperties={{
              context: "hero",
              link_type: "external",
              title: "shadcn labs",
              url: LINK.SHADCN_LABS,
            }}
            href={LINK.SHADCN_LABS}
            preview={previews[LINK.SHADCN_LABS]}
            previewProps={{
              delay: 0.1,
              icon: <Icons.shadcnlabsApp className="size-full" />,
              side: "bottom",
              title: "Shadcn Labs",
            }}
            target="_blank"
          >
            Shadcn Labs
          </AppLink>{" "}
          and{" "}
          <AppLink
            eventName="external_link_click"
            eventProperties={{
              context: "hero",
              link_type: "external",
              title: "motionvideo",
              url: LINK.MOTIONVIDEO,
            }}
            href={LINK.MOTIONVIDEO}
            preview={previews[LINK.MOTIONVIDEO]}
            previewProps={{
              delay: 0.1,
              icon: <Icons.motionvideo className="size-full" />,
              side: "bottom",
              title: "MotionVideo",
            }}
            target="_blank"
          >
            MotionVideo
          </AppLink>
          . I care deeply about visual craft and obsess over building products
          that feel fast, polished, and human.
        </p>
      </div>
      <div className="flex flex-row items-center gap-2">
        <Button
          nativeButton={false}
          render={
            <AppLink
              href={LINK.CALENDLY}
              target="_blank"
              eventName="schedule_meet_click"
            />
          }
        >
          <IconCalendarEvent />
          Book a call
        </Button>
        <Button
          variant="outline"
          nativeButton={false}
          render={
            <AppLink
              href={`mailto:${LINK.EMAIL}`}
              target="_blank"
              eventName="send_email_click"
            />
          }
        >
          <IconMail />
          Send an email
        </Button>
      </div>
    </IntroSection>
  );
};

export { AboutSection };
