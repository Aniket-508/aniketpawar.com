"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const GridModeContext = createContext<{
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
  toggleGridMode: () => void;
} | null>(null);

export const GridModeProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [enabled, setEnabled] = useState(false);

  const toggleGridMode = useCallback(() => setEnabled((prev) => !prev), []);

  useEffect(() => {
    document.documentElement.dataset.gridMode = enabled ? "true" : "false";
  }, [enabled]);

  return (
    <GridModeContext.Provider value={{ enabled, setEnabled, toggleGridMode }}>
      {children}
    </GridModeContext.Provider>
  );
};

export const useGridMode = () => {
  const context = useContext(GridModeContext);

  if (!context) {
    throw new Error("useGridMode must be used within a GridModeProvider");
  }

  return context;
};
