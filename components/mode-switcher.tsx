"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { IconDeviceDesktop, IconMoon, IconSun } from "@tabler/icons-react";
import { useTheme } from "next-themes";

import { useMounted } from "@/hooks/use-mounted";
import { cn } from "@/lib/utils";

const THEME_OPTIONS = [
  { icon: IconDeviceDesktop, value: "system" },
  { icon: IconSun, value: "light" },
  { icon: IconMoon, value: "dark" },
] as const;

export const ModeSwitcher = () => {
  const { theme, setTheme } = useTheme();
  const isMounted = useMounted();

  if (!isMounted) {
    return <div className="flex h-7 w-[5.25rem]" />;
  }

  return (
    <RadioGroup
      aria-label="Theme"
      className="inline-flex items-center rounded-full bg-background inset-ring-1 inset-ring-border"
      value={theme ?? "system"}
      onValueChange={(value) => {
        if (typeof value === "string") {
          setTheme(value);
        }
      }}
    >
      {THEME_OPTIONS.map((option) => {
        const Icon = option.icon;

        return (
          <Radio.Root
            key={option.value}
            value={option.value}
            aria-label={`Switch to ${option.value} theme`}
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
