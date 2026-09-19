"use client";

import { useRef, useEffect, useCallback } from "react";

interface ScratchCanvasProps {
  coverSrc: string;
  width: number;
  height: number;
  onProgress: (progress: number) => void;
  onThresholdReached: () => void;
  onDirectionChanges?: (count: number) => void;
  threshold?: number;
  disabled?: boolean;
}

export default function ScratchCanvas({
  coverSrc,
  width,
  height,
  onProgress,
  onThresholdReached,
  onDirectionChanges,
  threshold = 0.6,
  disabled = false,
}: ScratchCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);
  const thresholdReached = useRef(false);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);

  // Direction tracking
  const lastDirection = useRef<"left" | "right" | null>(null);
  const directionChanges = useRef(0);
  const lastRawX = useRef<number | null>(null);

  const brushSize = Math.max(width, height) * 0.08;

  const getProgress = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const ctx = canvas.getContext("2d");
    if (!ctx) return 0;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;
    let transparent = 0;
    const total = pixels.length / 4;

    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] === 0) transparent++;
    }

    return transparent / total;
  }, []);

  const scratch = useCallback(
    (x: number, y: number) => {
      const canvas = canvasRef.current;
      if (!canvas || disabled) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const cx = (x - rect.left) * scaleX;
      const cy = (y - rect.top) * scaleY;

      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();

      if (lastPoint.current) {
        const dx = cx - lastPoint.current.x;
        const dy = cy - lastPoint.current.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const steps = Math.max(1, Math.floor(dist / (brushSize * 0.3)));

        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const px = lastPoint.current.x + dx * t;
          const py = lastPoint.current.y + dy * t;
          ctx.moveTo(px, py);
          ctx.arc(px, py, brushSize * scaleX, 0, Math.PI * 2);
        }
      } else {
        ctx.arc(cx, cy, brushSize * scaleX, 0, Math.PI * 2);
      }

      ctx.fill();
      lastPoint.current = { x: cx, y: cy };

      // Track horizontal direction changes (minimum 15px movement to count)
      if (lastRawX.current !== null) {
        const deltaX = x - lastRawX.current;
        if (Math.abs(deltaX) > 15) {
          const dir: "left" | "right" = deltaX < 0 ? "left" : "right";
          if (lastDirection.current !== null && dir !== lastDirection.current) {
            directionChanges.current++;
            onDirectionChanges?.(directionChanges.current);
          }
          lastDirection.current = dir;
          lastRawX.current = x;
        }
      } else {
        lastRawX.current = x;
      }

      const progress = getProgress();
      onProgress(progress);

      if (progress >= threshold && !thresholdReached.current) {
        thresholdReached.current = true;
        onThresholdReached();
      }
    },
    [brushSize, disabled, getProgress, onProgress, onThresholdReached, onDirectionChanges, threshold]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    img.src = coverSrc;
  }, [coverSrc, width, height]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || disabled) return;

    const handleStart = (e: MouseEvent | TouchEvent) => {
      e.preventDefault();
      isDrawing.current = true;
      lastPoint.current = null;
      lastRawX.current = null;
      const point = "touches" in e ? e.touches[0] : e;
      scratch(point.clientX, point.clientY);
    };

    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!isDrawing.current) return;
      e.preventDefault();
      const point = "touches" in e ? e.touches[0] : e;
      scratch(point.clientX, point.clientY);
    };

    const handleEnd = () => {
      isDrawing.current = false;
      lastPoint.current = null;
    };

    canvas.addEventListener("mousedown", handleStart);
    canvas.addEventListener("mousemove", handleMove);
    canvas.addEventListener("mouseup", handleEnd);
    canvas.addEventListener("mouseleave", handleEnd);
    canvas.addEventListener("touchstart", handleStart, { passive: false });
    canvas.addEventListener("touchmove", handleMove, { passive: false });
    canvas.addEventListener("touchend", handleEnd);

    return () => {
      canvas.removeEventListener("mousedown", handleStart);
      canvas.removeEventListener("mousemove", handleMove);
      canvas.removeEventListener("mouseup", handleEnd);
      canvas.removeEventListener("mouseleave", handleEnd);
      canvas.removeEventListener("touchstart", handleStart);
      canvas.removeEventListener("touchmove", handleMove);
      canvas.removeEventListener("touchend", handleEnd);
    };
  }, [scratch, disabled]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: "100%", height: "100%", touchAction: "none" }}
      className={`rounded-2xl ${disabled ? "opacity-50 pointer-events-none" : "cursor-pointer"}`}
    />
  );
}
