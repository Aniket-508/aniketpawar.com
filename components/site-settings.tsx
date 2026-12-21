"use client";

import { IconSettings } from "@tabler/icons-react";
import { useState } from "react";
import { useHotkeys } from "react-hotkeys-hook";

import { GridModeSwitcher } from "@/components/grid-mode-switcher";
import { ModeSwitcher } from "@/components/mode-switcher";
import { SoundSwitcher } from "@/components/sound-switcher";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Kbd } from "@/components/ui/kbd";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { setSoundMuted, useSoundMuted } from "@/components/ui/sound";
import { useGridModeToggle } from "@/hooks/use-grid-mode-toggle";
import { useIsMobile } from "@/hooks/use-mobile";
import { useThemeToggle } from "@/hooks/use-theme-toggle";
import { trackSoundToggle } from "@/lib/events";

export const SiteSettings = () => {
  const [isOpen, setIsOpen] = useState(false);
  const isMobile = useIsMobile();
  const muted = useSoundMuted();

  useThemeToggle();
  useGridModeToggle();
  useHotkeys(
    "s",
    (event) => {
      if (!event.repeat) {
        setSoundMuted(!muted);
        trackSoundToggle(muted);
      }
    },
    { enableOnFormTags: ["radio"], preventDefault: true }
  );

  const trigger = (
    <Button
      variant="ghost"
      size="icon-sm"
      className="group/settings"
      aria-label="Settings"
    >
      <IconSettings />
    </Button>
  );

  const content = (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="w-12 text-sm">Theme</span>
          {!isMobile && <Kbd>D</Kbd>}
        </div>
        <ModeSwitcher />
      </div>
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="w-12 text-sm">Sound</span>
          {!isMobile && <Kbd>S</Kbd>}
        </div>
        <SoundSwitcher />
      </div>
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="w-12 text-sm">Borders</span>
          {!isMobile && <Kbd>B</Kbd>}
        </div>
        <GridModeSwitcher />
      </div>
    </div>
  );

  return (
    <>
      {isMobile ? (
        <Drawer open={isOpen} onOpenChange={setIsOpen}>
          <DrawerTrigger asChild>{trigger}</DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Settings</DrawerTitle>
              <DrawerDescription>Manage site preferences</DrawerDescription>
            </DrawerHeader>
            <div className="px-4 pb-4">{content}</div>
            <div className="p-4 pt-0">
              <DrawerClose asChild>
                <Button className="w-full">Done</Button>
              </DrawerClose>
            </div>
          </DrawerContent>
        </Drawer>
      ) : (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger render={trigger} />
          <PopoverContent className="w-56">{content}</PopoverContent>
        </Popover>
      )}
    </>
  );
};
