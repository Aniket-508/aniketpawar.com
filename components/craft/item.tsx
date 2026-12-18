"use client";

import Link from "next/link";

import { MediaPreview } from "@/components/media-preview";
import {
  Glimpse,
  GlimpseContent,
  GlimpseTrigger,
} from "@/components/ui/glimpse";
import { Title } from "@/components/ui/title";
import { ROUTES } from "@/constants/routes";
import { trackCraftDetailClick } from "@/lib/events";
import { cn } from "@/lib/utils";
import type { Craft } from "@/types/crafts";

interface CraftItemProps
  extends Craft, Omit<React.ComponentProps<"div">, "title"> {
  showHeader?: boolean;
  variant?: string;
}

const CraftItem = ({
  slug,
  title,
  description,
  links,
  showHeader = true,
  variant = "list",
  className,
  ...attr
}: CraftItemProps) => {
  const isGrid = variant === "grid";

  const craftHref = `${ROUTES.CRAFTS}/${slug}`;

  const trackClick = () =>
    trackCraftDetailClick(slug, title, showHeader ? "home" : "listing");

  const titleLink = (
    <Link
      href={craftHref}
      className="hover:underline underline-offset-4 whitespace-nowrap"
      onClick={trackClick}
    >
      {title}
    </Link>
  );

  if (isGrid) {
    return (
      <div
        data-view-transition={`craft-${slug}-item`}
        className={cn(
          "py-4 w-full transition-[border-color,opacity] duration-50 hover:opacity-100 group-hover:opacity-30 flex flex-col items-start gap-1",
          className
        )}
        {...attr}
      >
        <div
          className="mb-1 w-full"
          data-view-transition={`craft-${slug}-preview`}
        >
          <MediaPreview src={links.preview} title={title} type="video" />
        </div>
        <Title
          className="font-sans text-base font-normal flex-1"
          render={
            showHeader ? (
              <h3 data-view-transition={`craft-${slug}-title`}>{titleLink}</h3>
            ) : (
              <h2 data-view-transition={`craft-${slug}-title`}>{titleLink}</h2>
            )
          }
        />
        <p
          data-view-transition={`craft-${slug}-description`}
          className="text-muted-foreground text-sm font-normal max-w-full"
          title={description}
        >
          {description}
        </p>
      </div>
    );
  }

  return (
    <Glimpse>
      <GlimpseTrigger
        data-view-transition={`craft-${slug}-item`}
        className={cn(
          "py-4 w-full transition-[border-color,opacity] duration-50 hover:opacity-100 group-hover:opacity-30 flex items-center justify-between gap-2 min-w-0 cursor-pointer",
          className
        )}
        href={craftHref}
        onClick={trackClick}
      >
        <Title
          className="font-sans text-base font-normal flex-1"
          render={
            showHeader ? (
              <h3 data-view-transition={`craft-${slug}-title`}>{title}</h3>
            ) : (
              <h2 data-view-transition={`craft-${slug}-title`}>{title}</h2>
            )
          }
        />
        <p
          data-view-transition={`craft-${slug}-description`}
          className="text-muted-foreground text-sm font-normal truncate max-w-[60%]"
          title={description}
        >
          {description}
        </p>
      </GlimpseTrigger>
      <GlimpseContent side="left" sideOffset={8} className="ring-0 p-0 w-80">
        <MediaPreview src={links.preview} title={title} type="video" />
      </GlimpseContent>
    </Glimpse>
  );
};

export { CraftItem, type CraftItemProps };
