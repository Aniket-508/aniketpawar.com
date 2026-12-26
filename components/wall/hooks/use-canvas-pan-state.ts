import { useCallback, useRef, useState } from "react";
import type { SetStateAction } from "react";

export interface Point {
  x: number;
  y: number;
}

const ORIGIN: Point = { x: 0, y: 0 };

export const useCanvasPanState = () => {
  const [pan, setPanState] = useState<Point>(ORIGIN);
  const panRef = useRef(pan);

  const setPan = useCallback((value: SetStateAction<Point>) => {
    // Gestures read the ref before React renders, so update it immediately.
    panRef.current =
      typeof value === "function" ? value(panRef.current) : value;
    setPanState(panRef.current);
  }, []);

  return {
    pan,
    panRef,
    setPan,
  } as const;
};
