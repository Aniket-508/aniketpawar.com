import { Suspense } from "react";

import {
  GitHubContributions,
  GitHubContributionsFallback,
} from "@/components/about/github-contributions";
import { CopyLink } from "@/components/copy-link";
import { Section } from "@/components/ui/section";
import { Title } from "@/components/ui/title";
import { getGitHubContributions } from "@/lib/github/contributions";
import { cn } from "@/lib/utils";

const PerformanceSection = () => {
  const contributions = getGitHubContributions();

  return (
    <Section className={cn("delay-200 flex flex-col gap-4")} id="performance">
      <div className="group/performance flex items-center gap-1">
        <Title
          className="text-xl font-medium italic"
          render={<h2>{"performance."}</h2>}
        />
        <CopyLink
          title={"Performance"}
          className="hidden group-hover/performance:inline-flex"
        />
      </div>
      <Suspense fallback={<GitHubContributionsFallback />}>
        <GitHubContributions contributions={contributions} />
      </Suspense>
    </Section>
  );
};

export { PerformanceSection };
