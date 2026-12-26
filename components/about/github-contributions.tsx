"use client";

import { format } from "date-fns";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useMounted } from "@/hooks/use-mounted";
import { cn } from "@/lib/utils";

import {
  ContributionGraph,
  ContributionGraphBlock,
  ContributionGraphCalendar,
  ContributionGraphFooter,
  ContributionGraphLegend,
  ContributionGraphTotalCount,
} from "./contribution-graph";
import type { Activity } from "./contribution-graph";

export const GitHubContributions = ({
  contributions: data,
  className,
}: {
  contributions: Activity[];
  className?: string;
}) => {
  const mounted = useMounted();

  return (
    <ContributionGraph
      className={cn("w-full", className)}
      data={data}
      blockSize={11}
      blockMargin={3}
      blockRadius={2}
    >
      {mounted ? (
        <ContributionGraphCalendar
          className="no-scrollbar"
          title="GitHub Contributions"
        >
          {({ activity, dayIndex, weekIndex }) => (
            <Tooltip>
              <TooltipTrigger render={<g />}>
                <ContributionGraphBlock
                  activity={activity}
                  dayIndex={dayIndex}
                  weekIndex={weekIndex}
                />
              </TooltipTrigger>
              <TooltipContent className="font-sans">
                <p>
                  {activity.count} contribution
                  {activity.count > 1 ? "s" : null} on{" "}
                  {format(new Date(activity.date), "dd.MM.yyyy")}
                </p>
              </TooltipContent>
            </Tooltip>
          )}
        </ContributionGraphCalendar>
      ) : (
        <div
          aria-hidden="true"
          className="h-[117px] [@media(scripting:none)]:hidden"
        />
      )}

      <ContributionGraphFooter>
        <ContributionGraphTotalCount>
          {({ totalCount }) => (
            <div className="text-muted-foreground">
              {totalCount.toLocaleString("en")} contributions in the last year
            </div>
          )}
        </ContributionGraphTotalCount>

        {mounted && <ContributionGraphLegend />}
      </ContributionGraphFooter>
    </ContributionGraph>
  );
};
