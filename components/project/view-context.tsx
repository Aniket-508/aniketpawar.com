"use client";

import {
  createContext,
  useCallback,
  useContext,
  useId,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";

import { DEFAULT_PROJECT_SOURCE } from "@/constants/projects";
import type { Variant } from "@/lib/events";
import type { ProjectSource } from "@/types/projects";

interface ProjectsViewContextValue {
  source: ProjectSource;
  setSource: (source: ProjectSource) => void;
  variant: Variant;
  setVariant: (variant: Variant) => void;
  listId: string;
}

const ProjectsViewContext = createContext<ProjectsViewContextValue | null>(
  null
);

interface ProjectsViewProviderProps {
  children: ReactNode;
  defaultSource?: ProjectSource;
  defaultVariant?: Variant;
}

const ProjectsViewProvider = ({
  children,
  defaultSource = DEFAULT_PROJECT_SOURCE,
  defaultVariant = "list",
}: ProjectsViewProviderProps) => {
  const [source, setSourceState] = useState<ProjectSource>(defaultSource);
  const [variant, setVariantState] = useState<Variant>(defaultVariant);
  const listId = useId();

  const setSource = useCallback((nextSource: ProjectSource) => {
    setSourceState(nextSource);
  }, []);

  const setVariant = useCallback((nextVariant: Variant) => {
    setVariantState(nextVariant);
  }, []);

  const value = useMemo(
    () => ({
      listId,
      setSource,
      setVariant,
      source,
      variant,
    }),
    [listId, setSource, setVariant, source, variant]
  );

  return (
    <ProjectsViewContext.Provider value={value}>
      {children}
    </ProjectsViewContext.Provider>
  );
};

const useProjectsView = (): ProjectsViewContextValue => {
  const context = useContext(ProjectsViewContext);

  if (!context) {
    throw new Error("useProjectsView must be used within ProjectsViewProvider");
  }

  return context;
};

export { ProjectsViewProvider, useProjectsView };
export type { ProjectsViewContextValue, ProjectsViewProviderProps };
