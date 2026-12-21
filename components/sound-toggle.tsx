"use client";

import { useRef } from "react";
import { useHotkeys } from "react-hotkeys-hook";

import { Kbd } from "@/components/ui/kbd";
import {
  SoundToggle as SoundToggleButton,
  useSoundMuted,
} from "@/components/ui/sound";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { trackSoundToggle } from "@/lib/events";

export const SoundToggle = () => {
  const muted = useSoundMuted();
  const buttonRef = useRef<HTMLButtonElement>(null);

  useHotkeys(
    "s",
    (event) => {
      if (!event.repeat) {
        buttonRef.current?.click();
      }
    },
    { preventDefault: true }
  );

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <SoundToggleButton
            ref={buttonRef}
            aria-keyshortcuts="S"
            onClick={() => trackSoundToggle(muted)}
          />
        }
      />
      <TooltipContent>
        Toggle Sound
        <Kbd>S</Kbd>
      </TooltipContent>
    </Tooltip>
  );
};
