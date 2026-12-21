"use client";

import { createContext, useContext } from "react";
import type { HapticInput } from "web-haptics";
import { useWebHaptics } from "web-haptics/react";

interface HapticsContextValue {
  trigger: (input?: HapticInput) => Promise<void>;
}

const HapticsContext = createContext<HapticsContextValue | null>(null);

export const HapticsProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const haptics = useWebHaptics();

  const trigger = async (input?: HapticInput) => {
    await haptics.trigger(input);
  };

  return (
    <HapticsContext.Provider value={{ trigger }}>
      {children}
    </HapticsContext.Provider>
  );
};

const noopTrigger = async (): Promise<void> => await Promise.resolve();

export const useHaptics = (): HapticsContextValue => {
  const context = useContext(HapticsContext);

  if (!context) {
    return {
      trigger: noopTrigger,
    };
  }

  return context;
};
