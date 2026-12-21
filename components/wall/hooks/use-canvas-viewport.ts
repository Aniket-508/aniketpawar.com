import { useEffect, useRef, useState } from "react";

import type { SignaturePosition } from "@/components/wall/lib/signature-layout";

import { useCanvasGestures } from "./use-canvas-gestures";
import { useCanvasPanState } from "./use-canvas-pan-state";
import { useCanvasScaleControls } from "./use-canvas-scale-controls";

const INITIAL_SCALE = 0.8;

const useCanvasViewport = (positions: SignaturePosition[]) => {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [isViewportReady, setIsViewportReady] = useState(false);

  const { pan, panRef, setPan } = useCanvasPanState();

  const {
    centerPan,
    scale,
    scaleRef,
    setScaleAtPoint,
    zoomIn,
    zoomOut,
    zoomPercent,
    zoomToFit,
  } = useCanvasScaleControls({
    canvasRef,
    initialScale: INITIAL_SCALE,
    panRef,
    positions,
    setPan,
  });

  const { onPointerDown, onPointerMove, wasDragging } = useCanvasGestures({
    canvasRef,
    panRef,
    scaleRef,
    setPan,
    setScaleAtPoint,
  });

  useEffect(() => {
    centerPan();
    setIsViewportReady(true);
  }, [centerPan]);

  return {
    canvasRef,
    isViewportReady,
    onPointerDown,
    onPointerMove,
    pan,
    scale,
    wasDragging,
    zoomIn,
    zoomOut,
    zoomPercent,
    zoomToFit,
  } as const;
};

export { useCanvasViewport };
