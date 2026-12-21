"use client";

import { IconArrowUpRight, IconWorld } from "@tabler/icons-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import type { GlimpseContentProps } from "@/components/ui/glimpse";
import {
  Glimpse,
  GlimpseContent,
  GlimpseDescription,
  GlimpseTitle,
  GlimpseTrigger,
} from "@/components/ui/glimpse";
import type { GlimpseData } from "@/components/ui/glimpse/types";
import { Skeleton } from "@/components/ui/skeleton";
import { UTM_PARAMS } from "@/constants/site";
import { trackEvent } from "@/lib/events";
import type { EventName } from "@/lib/events";
import { addQueryParams } from "@/lib/url";
import { cn } from "@/lib/utils";

interface AppLinkPreviewProps {
  side?: GlimpseContentProps["side"];
  icon?: ReactNode;
  title?: string;
  description?: string;
  delay?: number;
}

interface AppLinkProps extends React.ComponentProps<typeof Link> {
  eventName?: EventName;
  eventProperties?: Record<string, string | number | boolean | null>;
  external?: boolean;
  preview?: GlimpseData | null;
  previewProps?: AppLinkPreviewProps;
}

interface PreviewCardProps {
  description?: string;
  href: string;
  icon?: ReactNode;
  onClick: React.MouseEventHandler<HTMLAnchorElement>;
  preview: GlimpseData;
  side: GlimpseContentProps["side"];
  title?: string;
}

const Favicon = ({ src }: { src: string }) => (
  // eslint-disable-next-line next/no-img-element
  <img alt="" className="size-4" src={src} />
);

const PreviewCard = ({
  description,
  href,
  icon,
  onClick,
  preview,
  side,
  title,
}: PreviewCardProps) => {
  const [imageStatus, setImageStatus] = useState<
    "loading" | "loaded" | "error"
  >("loading");

  const hostname =
    href
      .replace(/^https?:\/\//u, "")
      .split(/[/?#]/u)
      .at(0) ?? href;
  const { favicon } = preview;

  return (
    <GlimpseContent
      align="start"
      alignOffset={0}
      className="w-80 overflow-hidden p-0"
      side={side}
    >
      <a
        className="block"
        href={href}
        onClick={onClick}
        rel="noreferrer"
        target="_blank"
      >
        {preview.image ? (
          <div className="relative aspect-[120/63] w-full overflow-hidden border-b">
            {imageStatus === "loading" ? (
              <Skeleton className="absolute inset-0 rounded-none" />
            ) : null}
            {/* eslint-disable-next-line next/no-img-element */}
            <img
              alt=""
              className={cn(
                "size-full object-cover transition-opacity duration-200",
                imageStatus === "loaded" ? "opacity-100" : "opacity-0"
              )}
              onError={() => setImageStatus("error")}
              onLoad={() => setImageStatus("loaded")}
              src={preview.image}
            />
          </div>
        ) : null}
        <div className="space-y-2 p-2.5">
          <div className="flex items-center gap-2">
            <span className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-md">
              {icon ??
                (favicon ? (
                  <Favicon src={favicon} />
                ) : (
                  <IconWorld className="size-4" />
                ))}
            </span>
            <GlimpseTitle className="text-sm">
              {title ?? preview.title ?? hostname}
            </GlimpseTitle>
            <span className="ml-auto shrink-0 text-muted-foreground text-xs">
              {hostname}
            </span>
          </div>
          {(description ?? preview.description) ? (
            <GlimpseDescription className="line-clamp-2">
              {description ?? preview.description}
            </GlimpseDescription>
          ) : null}
          <span className={cn(buttonVariants({ size: "sm" }), "w-fit")}>
            Learn more
          </span>
        </div>
      </a>
    </GlimpseContent>
  );
};

const AppLink = ({
  eventName,
  eventProperties,
  external = false,
  preview,
  previewProps,
  className,
  onClick,
  children,
  href,
  ...props
}: AppLinkProps) => {
  const {
    side = "right",
    icon,
    title,
    description,
    delay,
  } = previewProps ?? {};

  const linkClassName = cn(
    external &&
      "after:bg-primary hover:text-primary active:text-primary data-popup-open:text-primary relative inline-flex items-center gap-0.5 text-base font-medium transition-all after:absolute after:-bottom-0.5 after:left-0 after:h-[1.5px] after:w-0 after:transition-all after:duration-300 hover:gap-1 hover:after:w-full data-popup-open:after:w-full",
    className
  );

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (eventName) {
      trackEvent({ name: eventName, properties: eventProperties });
    }
    onClick?.(event);
  };

  const hrefString = typeof href === "string" ? href : (href?.pathname ?? "");
  const previewHref = external
    ? addQueryParams(hrefString, UTM_PARAMS)
    : hrefString;

  const triggerChildren = (
    <>
      <span>{children}</span>
      {external ? <IconArrowUpRight className="h-4 w-4" /> : null}
    </>
  );

  if (preview) {
    return (
      <Glimpse>
        <GlimpseTrigger
          className={linkClassName}
          closeDelay={delay}
          delay={delay}
          href={previewHref}
          onClick={handleClick}
          {...props}
        >
          {triggerChildren}
        </GlimpseTrigger>
        <PreviewCard
          description={description}
          href={previewHref}
          icon={icon}
          onClick={handleClick}
          preview={preview}
          side={side}
          title={title}
        />
      </Glimpse>
    );
  }

  if (external) {
    return (
      <Glimpse>
        <GlimpseTrigger
          className={linkClassName}
          href={previewHref}
          onClick={handleClick}
          {...props}
        >
          {triggerChildren}
        </GlimpseTrigger>
      </Glimpse>
    );
  }

  return (
    <Link
      className={linkClassName}
      href={href}
      onClick={handleClick}
      {...props}
    >
      {children}
    </Link>
  );
};

export { AppLink, type AppLinkProps, type AppLinkPreviewProps };
