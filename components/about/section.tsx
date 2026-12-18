import { CalendarDaysIcon, MailIcon } from "lucide-react";
import { Suspense } from "react";

import {
  GitHubContributions,
  GitHubContributionsFallback,
} from "@/components/about/github-contributions";
import { IntroSection } from "@/components/about/intro-section";
import { Icons } from "@/components/icons";
import { AppLink } from "@/components/ui/app-link";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { prefetchGlimpses } from "@/components/ui/glimpse/server";
import { LINK } from "@/constants/links";
import { getGitHubContributions } from "@/lib/github/contributions";

const AboutSection = async () => {
  const contributions = getGitHubContributions();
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
      <Callout className="space-y-1 p-1">
        <Suspense fallback={<GitHubContributionsFallback />}>
          <GitHubContributions contributions={contributions} />
        </Suspense>
        <div className="flex flex-col gap-3 p-2">
          <p>
            Interested in working together? Check out my{" "}
            <AppLink
              href={LINK.RESUME}
              target="_blank"
              className="text-muted-foreground text-sm font-medium inline-flex min-w-17.25"
              external
              eventName="resume_click"
              eventProperties={{ location: "work_together" }}
            >
              Resume
            </AppLink>
          </p>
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
              <CalendarDaysIcon />
              Book an intro call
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
              <MailIcon />
              Send an email
            </Button>
          </div>
        </div>
      </Callout>
    </IntroSection>
  );
};

export { AboutSection };
