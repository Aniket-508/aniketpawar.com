"use client";

import type { StrokeOptions } from "perfect-freehand";
import { getStroke } from "perfect-freehand";
import type { PointerEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import { getSvgPathFromStroke } from "@/components/signature-pad/helper";
import { Point } from "@/components/signature-pad/point";
import { cn } from "@/lib/utils";

const DPI = 2;
const MIN_POINT_DISTANCE = 5;

type Line = Point[];

const getCanvasContext = (canvas: HTMLCanvasElement) => {
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Signature pad canvas context is not available.");
  }

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";

  return context;
};

const getStrokeOptions = (canvas: HTMLCanvasElement) => {
  const size = Math.min(canvas.height, canvas.width) * 0.03;

  return {
    end: {
      taper: size * 2,
    },
    size,
    smoothing: 0.5,
    streamline: 0.5,
    thinning: 0.25,
  } satisfies StrokeOptions;
};

const drawLine = (
  context: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  line: Line
) => {
  const path = new Path2D(
    getSvgPathFromStroke(getStroke(line, getStrokeOptions(canvas)))
  );

  context.fill(path);
};

interface SignaturePadProps {
  className?: string;
  onChange: (signatureDataUrl: string | null) => void;
}

const SignaturePad = ({ className, onChange }: SignaturePadProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const linesRef = useRef<Line[]>([]);
  const currentLineRef = useRef<Line>([]);
  const isDrawingRef = useRef(false);
  const [lineCount, setLineCount] = useState(0);

  const redraw = useCallback((previewLine?: Line) => {
    const canvas = canvasRef.current;

    if (!canvas || canvas.width === 0 || canvas.height === 0) {
      return;
    }

    const context = getCanvasContext(canvas);

    context.clearRect(0, 0, canvas.width, canvas.height);

    for (const line of linesRef.current) {
      drawLine(context, canvas, line);
    }

    if (previewLine) {
      drawLine(context, canvas, previewLine);
    }
  }, []);

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return false;
    }

    const { clientHeight, clientWidth } = canvas;

    if (clientWidth === 0 || clientHeight === 0) {
      return false;
    }

    const nextWidth = Math.round(clientWidth * DPI);
    const nextHeight = Math.round(clientHeight * DPI);

    if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
      const previousWidth = canvas.width;
      const previousHeight = canvas.height;

      if (previousWidth > 0 && previousHeight > 0) {
        const scaleX = nextWidth / previousWidth;
        const scaleY = nextHeight / previousHeight;

        linesRef.current = linesRef.current.map((line) =>
          line.map((point) => new Point(point.x * scaleX, point.y * scaleY))
        );
        currentLineRef.current = currentLineRef.current.map(
          (point) => new Point(point.x * scaleX, point.y * scaleY)
        );
      }

      canvas.width = nextWidth;
      canvas.height = nextHeight;
      redraw();

      if (linesRef.current.length > 0) {
        onChangeRef.current(canvas.toDataURL());
      }
    }

    return true;
  }, [redraw]);

  const publishChange = () => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    if (canvas.width === 0 || canvas.height === 0) {
      if (!syncCanvasSize()) {
        onChange(null);
        return;
      }
      redraw();
    }

    onChange(linesRef.current.length === 0 ? null : canvas.toDataURL());
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (event.cancelable) {
      event.preventDefault();
    }

    syncCanvasSize();
    isDrawingRef.current = true;
    currentLineRef.current = [Point.fromPointerEvent(event, DPI)];
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (event.cancelable) {
      event.preventDefault();
    }

    if (!isDrawingRef.current) {
      return;
    }

    const currentLine = currentLineRef.current;
    const lastPoint = currentLine.at(-1);

    if (!lastPoint) {
      throw new Error("Signature pad move received without an active line.");
    }

    const point = Point.fromPointerEvent(event, DPI);

    if (point.distanceTo(lastPoint) <= MIN_POINT_DISTANCE) {
      return;
    }

    const nextLine = [...currentLine, point];
    currentLineRef.current = nextLine;
    redraw(nextLine);
  };

  const onPointerUp = (
    event: PointerEvent<HTMLCanvasElement>,
    shouldCommit = true
  ) => {
    if (event.cancelable) {
      event.preventDefault();
    }

    if (!isDrawingRef.current) {
      return;
    }

    isDrawingRef.current = false;

    const currentLine = currentLineRef.current;
    currentLineRef.current = [];

    if (!shouldCommit || currentLine.length === 0) {
      redraw();
      return;
    }

    const nextLines = [
      ...linesRef.current,
      [...currentLine, Point.fromPointerEvent(event, DPI)],
    ];

    linesRef.current = nextLines;
    setLineCount(nextLines.length);
    redraw();
    publishChange();
  };

  const onPointerEnter = (event: PointerEvent<HTMLCanvasElement>) => {
    if (event.cancelable) {
      event.preventDefault();
    }

    if ("buttons" in event && event.buttons === 1) {
      onPointerDown(event);
    }
  };

  const onPointerLeave = (event: PointerEvent<HTMLCanvasElement>) => {
    if (event.cancelable) {
      event.preventDefault();
    }

    onPointerUp(event, false);
  };

  const onClearClick = () => {
    linesRef.current = [];
    currentLineRef.current = [];
    isDrawingRef.current = false;
    setLineCount(0);
    redraw();
    onChange(null);
  };

  const onUndoClick = () => {
    if (linesRef.current.length === 0) {
      return;
    }

    linesRef.current = linesRef.current.slice(0, -1);
    setLineCount(linesRef.current.length);
    redraw();
    publishChange();
  };

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    syncCanvasSize();

    const observer = new ResizeObserver(() => {
      syncCanvasSize();
    });

    observer.observe(canvas);

    return () => {
      observer.disconnect();
    };
  }, [syncCanvasSize]);

  return (
    <div className="relative block">
      <canvas
        ref={canvasRef}
        aria-label="Signature pad"
        className={cn("relative block dark:invert", className)}
        style={{ touchAction: "none" }}
        onPointerDown={onPointerDown}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      />

      <div className="absolute right-4 bottom-4 flex gap-2">
        <button
          className="text-muted-foreground/60 hover:text-muted-foreground rounded-full p-0 text-xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          onClick={onClearClick}
          type="button"
        >
          Clear Signature
        </button>
      </div>

      {lineCount > 0 && (
        <div className="absolute bottom-4 left-4 flex gap-2">
          <button
            className="text-muted-foreground/60 hover:text-muted-foreground rounded-full p-0 text-xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            onClick={onUndoClick}
            title="undo"
            type="button"
          >
            Undo
            <span className="sr-only">Undo</span>
          </button>
        </div>
      )}
    </div>
  );
};

export { SignaturePad };
