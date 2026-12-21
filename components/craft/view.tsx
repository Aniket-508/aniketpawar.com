"use client";

import { useId, useState } from "react";

import { CopyLink } from "@/components/copy-link";
import { Title } from "@/components/ui/title";
import { ViewToggle } from "@/components/view-tabs";
import type { Variant } from "@/lib/events";
import { cn } from "@/lib/utils";
import type { Craft } from "@/types/crafts";

import { CraftItem } from "./item";

interface CraftsViewProps {
  crafts: readonly Craft[];
  showHeader?: boolean;
  headerClassName?: string;
  defaultVariant?: Variant;
  viewClassName?: string;
}

const CraftsView = ({
  crafts,
  showHeader = true,
  headerClassName,
  viewClassName,
  defaultVariant = "list",
}: CraftsViewProps) => {
  const [variant, setVariant] = useState(defaultVariant);
  const listId = useId();

  return (
    <>
      {showHeader && (
        <div
          className={cn(
            "flex items-center justify-between gap-4",
            headerClassName
          )}
        >
          <div className="group/projects flex-1 flex items-center gap-1">
            <Title
              className="text-xl font-medium italic"
              render={<h2>{"crafts."}</h2>}
            />
            <CopyLink
              title={"Crafts"}
              className="hidden group-hover/projects:inline-flex"
            />
          </div>

          <ViewToggle
            value={variant}
            onChange={setVariant}
            section="crafts"
            listId={listId}
          />
        </div>
      )}

      <div
        id={listId}
        className={cn(
          "view-transition-list group grid grid-cols-1",
          variant === "list" &&
            "divide-y divide-transparent grid-mode:divide-border",
          viewClassName
        )}
      >
        {crafts.map((craft) => (
          <CraftItem
            key={craft.slug}
            {...craft}
            variant={variant}
            showHeader={showHeader}
          />
        ))}
      </div>
    </>
  );
};

export { CraftsView };
