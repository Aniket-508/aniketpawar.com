"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { IconLayoutList, IconTable } from "@tabler/icons-react";

import { cn } from "@/lib/utils";
import { useGridMode } from "@/providers/grid-mode-provider";

const GRID_OPTIONS = [
  { icon: IconLayoutList, label: "off", value: "off" },
  { icon: IconTable, label: "on", value: "on" },
] as const;

export const GridModeSwitcher = () => {
  const { enabled, setEnabled } = useGridMode();

  return (
    <RadioGroup
      aria-label="Grid mode"
      className="inline-flex items-center rounded-full bg-background inset-ring-1 inset-ring-border"
      value={enabled ? "on" : "off"}
      onValueChange={(value) => setEnabled(value === "on")}
    >
      {GRID_OPTIONS.map((option) => {
        const Icon = option.icon;

        return (
          <Radio.Root
            key={option.label}
            value={option.value}
            aria-label={`Grid mode ${option.label}`}
            className={cn(
              "relative flex size-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none transition-[color,box-shadow] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-checked:text-foreground data-checked:inset-ring-1 data-checked:inset-ring-border [&_svg]:size-3.5"
            )}
          >
            <Icon />
          </Radio.Root>
        );
      })}
    </RadioGroup>
  );
};
