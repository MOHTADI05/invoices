"use client";

import { useRef, useState, useCallback } from "react";

type Point = { x: number; y: number };

export function SignaturePad({
  onSave,
  disabled,
  currentImageUrl,
}: {
  onSave: (dataUrl: string) => Promise<void>;
  disabled?: boolean;
  currentImageUrl?: string | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const lastPoint = useRef<Point | null>(null);

  const getPoint = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>): Point | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      if ("touches" in e) {
        const t = e.touches[0];
        if (!t) return null;
        return {
          x: (t.clientX - rect.left) * scaleX,
          y: (t.clientY - rect.top) * scaleY,
        };
      }
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY,
      };
    },
    []
  );

  const draw = useCallback(
    (from: Point, to: Point) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    },
    []
  );

  const startDrawing = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      const p = getPoint(e);
      if (p) {
        lastPoint.current = p;
        setIsDrawing(true);
        setHasDrawn(true);
      }
    },
    [getPoint]
  );

  const move = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      if (!isDrawing) return;
      const p = getPoint(e);
      if (p && lastPoint.current) {
        draw(lastPoint.current, p);
        lastPoint.current = p;
      }
    },
    [isDrawing, getPoint, draw]
  );

  const stopDrawing = useCallback(() => {
    setIsDrawing(false);
    lastPoint.current = null;
  }, []);

  const clear = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  }, []);

  const save = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasDrawn) return;
    const dataUrl = canvas.toDataURL("image/png");
    await onSave(dataUrl);
  }, [hasDrawn, onSave]);

  return (
    <div className="space-y-2">
      <div className="inline-block rounded border border-slate-300 bg-white">
        <canvas
          ref={canvasRef}
          width={400}
          height={160}
          className="block touch-none cursor-crosshair rounded"
          className="w-full max-w-[400px] h-40"
          onMouseDown={startDrawing}
          onMouseMove={move}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={move}
          onTouchEnd={stopDrawing}
          aria-label="Signature pad - draw your signature with mouse or finger"
        />
      </div>
      {currentImageUrl && (
        <p className="text-xs text-slate-500">Current signature on file. Draw above and save to replace.</p>
      )}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={clear}
          disabled={disabled}
          className="rounded border border-slate-300 bg-white px-3 py-1.5 text-sm hover:bg-slate-50 disabled:opacity-50"
        >
          Clear
        </button>
        <button
          type="button"
          onClick={save}
          disabled={disabled || !hasDrawn}
          className="rounded bg-primary-600 px-3 py-1.5 text-sm text-white hover:bg-primary-700 disabled:opacity-50"
        >
          Save signature
        </button>
      </div>
    </div>
  );
}
