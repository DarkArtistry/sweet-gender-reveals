"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { createShakeDetector } from "@/lib/shake";

interface ShakeDetectorProps {
  onShake: () => void;
  disabled?: boolean;
}

export default function ShakeDetector({ onShake, disabled = false }: ShakeDetectorProps) {
  const [permissionState, setPermissionState] = useState<
    "pending" | "granted" | "denied" | "unavailable"
  >("pending");
  const detectorRef = useRef<ReturnType<typeof createShakeDetector> | null>(null);

  useEffect(() => {
    const detector = createShakeDetector(onShake);
    detectorRef.current = detector;

    if (!detector.isAvailable()) {
      setPermissionState("unavailable");
      return;
    }

    // On non-iOS, permission is auto-granted
    detector.requestPermission().then((granted) => {
      if (granted) {
        setPermissionState("granted");
        if (!disabled) detector.start();
      } else {
        setPermissionState("pending");
      }
    });

    return () => detector.stop();
  }, [onShake, disabled]);

  useEffect(() => {
    if (!detectorRef.current) return;
    if (disabled) {
      detectorRef.current.stop();
    } else if (permissionState === "granted") {
      detectorRef.current.start();
    }
  }, [disabled, permissionState]);

  const requestPermission = async () => {
    if (!detectorRef.current) return;
    const granted = await detectorRef.current.requestPermission();
    if (granted) {
      setPermissionState("granted");
      if (!disabled) detectorRef.current.start();
    } else {
      setPermissionState("denied");
    }
  };

  if (permissionState === "unavailable" || permissionState === "denied") {
    return (
      <button
        onClick={onShake}
        disabled={disabled}
        className="btn-brand text-lg disabled:opacity-50"
      >
        Tap to Reveal!
      </button>
    );
  }

  if (permissionState === "pending") {
    return (
      <button
        onClick={requestPermission}
        className="btn-brand text-lg"
      >
        Enable Shake to Reveal
      </button>
    );
  }

  return (
    <div className="text-center">
      <motion.div
        animate={{ rotate: [-3, 3, -3] }}
        transition={{ duration: 0.3, repeat: Infinity, ease: "easeInOut" }}
      >
        <p className="text-xl font-heading font-bold text-purple mb-2">
          Shake Your Phone!
        </p>
        <p className="text-sm text-gray-500">
          Give it a good shake to reveal the surprise
        </p>
      </motion.div>
      <button
        onClick={onShake}
        disabled={disabled}
        className="mt-3 text-sm text-purple underline underline-offset-2 disabled:opacity-50"
      >
        or tap here to reveal
      </button>
    </div>
  );
}
