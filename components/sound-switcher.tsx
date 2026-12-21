"use client";

import { IconVolume, IconVolumeOff } from "@tabler/icons-react";

import { setSoundMuted, useSoundMuted } from "@/components/ui/sound";
import { useMounted } from "@/hooks/use-mounted";
import { trackSoundToggle } from "@/lib/events";
import { cn } from "@/lib/utils";

const SOUND_OPTIONS = [
  { icon: IconVolume, label: "on", value: true },
  { icon: IconVolumeOff, label: "off", value: false },
] as const;

export const SoundSwitcher = () => {
  const muted = useSoundMuted();
  const enabled = !muted;
  const isMounted = useMounted();

  if (!isMounted) {
    return <div className="flex h-7 w-14" />;
  }

  return (
    <div
      className="inline-flex items-center rounded-full bg-background inset-ring-1 inset-ring-border"
      role="radiogroup"
      aria-label="Sound"
    >
      {SOUND_OPTIONS.map((option) => {
        const Icon = option.icon;
        const isActive = enabled === option.value;

        return (
          <button
            key={option.label}
            type="button"
            data-active={isActive}
            className={cn(
              "relative flex size-7 items-center justify-center rounded-full text-muted-foreground transition-[color,box-shadow] hover:text-foreground data-[active=true]:text-foreground data-[active=true]:inset-ring-1 data-[active=true]:inset-ring-border [&_svg]:size-3.5"
            )}
            role="radio"
            aria-checked={isActive}
            aria-label={`Switch sound ${option.label}`}
            onClick={() => {
              setSoundMuted(!option.value);
              trackSoundToggle(option.value);
            }}
          >
            <Icon />
          </button>
        );
      })}
    </div>
  );
};
