import { useCallback, useRef, useState } from "react";
import type { Dispatch, RefObject, SetStateAction } from "react";

import {
  ELEMENT_HEIGHT,
  ELEMENT_WIDTH,
} from "@/components/wall/lib/signature-layout";
import type { SignaturePosition } from "@/components/wall/lib/signature-layout";
import { clamp } from "@/utils/math";

import type { Point } from "./use-canvas-pan-state";

const MIN_SCALE = 0.25;
const MAX_SCALE = 3;
const ZOOM_STEP = 0.06;
const FIT_PADDING_X = 32;
const FIT_PADDING_Y = 80;
const MAX_FIT_SCALE = 1;

const getCanvasElement = (canvasRef: RefObject<HTMLDivElement | null>) => {
  const canvasElement = canvasRef.current;

  if (!canvasElement) {
    throw new Error("Canvas viewport is missing while applying scale.");
  }

  return canvasElement;
};

interface UseCanvasScaleControlsOptions {
  canvasRef: RefObject<HTMLDivElement | null>;
  initialScale: number;
  panRef: { current: Point };
  positions: SignaturePosition[];
  setPan: Dispatch<SetStateAction<Point>>;
}

export const useCanvasScaleControls = ({
  canvasRef,
  initialScale,
  panRef,
  positions,
  setPan,
}: UseCanvasScaleControlsOptions) => {
  const initial = clamp(initialScale, MIN_SCALE, MAX_SCALE);

  const [scale, setScaleState] = useState(initial);
  const scaleRef = useRef(initial);

  const setScale = useCallback((value: SetStateAction<number>) => {
    setScaleState((previousScale) => {
      const nextScale =
        typeof value === "function" ? value(previousScale) : value;

      scaleRef.current = nextScale;
      return nextScale;
    });
  }, []);

  const clampScale = useCallback(
    (value: number) => clamp(value, MIN_SCALE, MAX_SCALE),
    []
  );

  const getViewportCenter = useCallback(
    (): Point => ({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    }),
    []
  );

  const setScaleKeepingPoint = useCallback(
    (clientX: number, clientY: number, targetScale: number) => {
      const nextScale = clampScale(targetScale);
      const canvasElement = getCanvasElement(canvasRef);
      const previousScale = scaleRef.current;
      const canvasBounds = canvasElement.getBoundingClientRect();
      const worldX =
        (clientX - canvasBounds.left - panRef.current.x) / previousScale;
      const worldY =
        (clientY - canvasBounds.top - panRef.current.y) / previousScale;
      const newPanX = clientX - canvasBounds.left - worldX * nextScale;
      const newPanY = clientY - canvasBounds.top - worldY * nextScale;

      setPan({ x: newPanX, y: newPanY });
      setScale(nextScale);
    },
    [canvasRef, clampScale, panRef, setPan, setScale]
  );

  const scaleByAtPoint = useCallback(
    (clientX: number, clientY: number, factor: number) => {
      const previousScale = scaleRef.current;
      const nextScale = Number.parseFloat((previousScale * factor).toFixed(3));

      setScaleKeepingPoint(clientX, clientY, nextScale);
    },
    [setScaleKeepingPoint]
  );

  const setScaleAtPoint = useCallback(
    (clientX: number, clientY: number, targetScale: number) => {
      setScaleKeepingPoint(clientX, clientY, targetScale);
    },
    [setScaleKeepingPoint]
  );

  const zoomIn = useCallback(() => {
    const { x, y } = getViewportCenter();
    scaleByAtPoint(x, y, 1 + ZOOM_STEP);
  }, [getViewportCenter, scaleByAtPoint]);

  const zoomOut = useCallback(() => {
    const { x, y } = getViewportCenter();
    scaleByAtPoint(x, y, 1 / (1 + ZOOM_STEP));
  }, [getViewportCenter, scaleByAtPoint]);

  const zoomToFit = useCallback(() => {
    if (positions.length === 0) {
      const nextPan = getViewportCenter();

      setScale(initial);
      setPan(nextPan);
      return;
    }

    let minX = Number.POSITIVE_INFINITY;
    let minY = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    let maxY = Number.NEGATIVE_INFINITY;

    for (const position of positions) {
      minX = Math.min(minX, position.x);
      minY = Math.min(minY, position.y);
      maxX = Math.max(maxX, position.x + ELEMENT_WIDTH);
      maxY = Math.max(maxY, position.y + ELEMENT_HEIGHT);
    }

    const bounds = canvasRef.current?.getBoundingClientRect();
    const viewportWidth = bounds?.width || window.innerWidth;
    const viewportHeight = bounds?.height || window.innerHeight;

    const contentWidth = Math.max(maxX - minX, 1);
    const contentHeight = Math.max(maxY - minY, 1);
    const availableWidth = Math.max(viewportWidth - FIT_PADDING_X * 2, 1);
    const availableHeight = Math.max(viewportHeight - FIT_PADDING_Y * 2, 1);

    const fitScale = clampScale(
      Math.min(
        availableWidth / contentWidth,
        availableHeight / contentHeight,
        MAX_FIT_SCALE
      )
    );

    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    setScale(fitScale);
    setPan({
      x: viewportWidth / 2 - centerX * fitScale,
      y: viewportHeight / 2 - centerY * fitScale,
    });
  }, [
    canvasRef,
    clampScale,
    getViewportCenter,
    initial,
    positions,
    setPan,
    setScale,
  ]);

  const centerPan = useCallback(() => {
    const nextPan = getViewportCenter();

    setPan((previousPan) =>
      previousPan.x === nextPan.x && previousPan.y === nextPan.y
        ? previousPan
        : nextPan
    );
  }, [getViewportCenter, setPan]);

  const zoomPercent = Math.round(scale * 100);

  return {
    centerPan,
    scale,
    scaleRef,
    setScaleAtPoint,
    zoomIn,
    zoomOut,
    zoomPercent,
    zoomToFit,
  } as const;
};
