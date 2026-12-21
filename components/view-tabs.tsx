"use client";

import { IconAlignJustified, IconLayoutGrid } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { trackViewModeChange } from "@/lib/events";
import type { Section, Variant } from "@/lib/events";

interface ViewToggleProps {
  value: Variant;
  onChange: (value: Variant) => void;
  section: Section;
  listId: string;
}

type TransitionScope = HTMLElement & {
  startViewTransition?: (update: () => void) => ViewTransition;
};

const requests = new WeakMap<HTMLElement, number>();
const transitions = new WeakMap<HTMLElement, ViewTransition>();

const ViewToggle = ({ value, onChange, section, listId }: ViewToggleProps) => {
  const [selection, setSelection] = useState(value);

  useEffect(() => {
    setSelection(value);
  }, [value]);

  return (
    <Tabs
      value={selection}
      onValueChange={async (next) => {
        if (!next || next === selection) {
          return;
        }

        const variant = next as Variant;
        setSelection(variant);
        trackViewModeChange(section, variant);
        const scope = document.querySelector<TransitionScope>(
          `#${CSS.escape(listId)}`
        );
        const nextRequest = ((scope && requests.get(scope)) ?? 0) + 1;
        if (scope) {
          requests.set(scope, nextRequest);
          transitions.get(scope)?.skipTransition();
        }

        const update = () => {
          // Skipping a transition still runs its callback; ignore superseded clicks.
          if (!scope || requests.get(scope) === nextRequest) {
            flushSync(() => onChange(variant));
          }
        };

        if (
          !scope?.startViewTransition ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          update();
          return;
        }

        // A document-scoped transition paints above fixed headers and portals.
        const transition = scope.startViewTransition(update);
        transitions.set(scope, transition);
        try {
          await transition.ready;
        } catch (error) {
          if (!(error instanceof DOMException) || error.name !== "AbortError") {
            throw error;
          }
        }
      }}
    >
      <TabsList>
        <Tooltip disabled={selection === "list"}>
          <TooltipTrigger
            render={
              <TabsTrigger
                value="list"
                aria-label="List"
                aria-controls={listId}
                className="px-1"
              />
            }
          >
            <IconAlignJustified />
          </TooltipTrigger>
          <TooltipContent sideOffset={8}>List</TooltipContent>
        </Tooltip>
        <Tooltip disabled={selection === "grid"}>
          <TooltipTrigger
            render={
              <TabsTrigger
                value="grid"
                aria-label="Showcase"
                aria-controls={listId}
                className="px-1"
              />
            }
          >
            <IconLayoutGrid />
          </TooltipTrigger>
          <TooltipContent sideOffset={8}>Showcase</TooltipContent>
        </Tooltip>
      </TabsList>
    </Tabs>
  );
};

export { ViewToggle };
