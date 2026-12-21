"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { IconVolume, IconVolumeOff } from "@tabler/icons-react";

import { setSoundMuted, useSoundMuted } from "@/components/ui/sound";
import { useMounted } from "@/hooks/use-mounted";
import { trackSoundToggle } from "@/lib/events";
import { cn } from "@/lib/utils";

const SOUND_OPTIONS = [
  { icon: IconVolume, label: "on", value: "on" },
  { icon: IconVolumeOff, label: "off", value: "off" },
] as const;

export const SoundSwitcher = () => {
  const muted = useSoundMuted();
  const isMounted = useMounted();

  if (!isMounted) {
    return <div className="flex h-7 w-14" />;
  }

  return (
    <RadioGroup
      aria-label="Sound"
      className="inline-flex items-center rounded-full bg-background inset-ring-1 inset-ring-border"
      value={muted ? "off" : "on"}
      onValueChange={(value) => {
        const nextEnabled = value === "on";
        setSoundMuted(!nextEnabled);
        trackSoundToggle(nextEnabled);
      }}
    >
      {SOUND_OPTIONS.map((option) => {
        const Icon = option.icon;

        return (
          <Radio.Root
            key={option.label}
            value={option.value}
            aria-label={`Switch sound ${option.label}`}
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
