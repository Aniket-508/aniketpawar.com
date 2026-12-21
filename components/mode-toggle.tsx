"use client";

import { IconMoon, IconSun } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useThemeToggle } from "@/hooks/use-theme-toggle";
import { trackThemeToggle } from "@/lib/events";

export const ModeToggle = () => {
  const { resolvedTheme, toggleTheme } = useThemeToggle();

  const handleToggle = () => {
    toggleTheme();
    trackThemeToggle(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="relative"
            aria-label="Dark mode"
            aria-pressed={resolvedTheme === "dark"}
            aria-keyshortcuts="D"
          />
        }
        onClick={handleToggle}
      >
        <IconSun className="scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90 motion-reduce:transition-none" />
        <IconMoon className="absolute scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0 motion-reduce:transition-none" />
      </TooltipTrigger>
      <TooltipContent>
        {resolvedTheme === "dark" ? "Delight" : "Go Dark"}
        <Kbd>D</Kbd>
      </TooltipContent>
    </Tooltip>
  );
};
