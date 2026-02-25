"use client";

import { useEffect, useCallback } from "react";
import confetti from "canvas-confetti";

interface ConfettiTriggerProps {
  gender: "pink" | "blue";
  fire: boolean;
}

const PINK_COLORS = ["#d63384", "#ffb6d9", "#a31562", "#ffd700", "#ff69b4"];
const BLUE_COLORS = ["#0d6efd", "#9ec5fe", "#0a58ca", "#ffd700", "#00bfff"];

export default function ConfettiTrigger({ gender, fire }: ConfettiTriggerProps) {
  const fireConfetti = useCallback(() => {
    const colors = gender === "pink" ? PINK_COLORS : BLUE_COLORS;
    const duration = 4000;
    const end = Date.now() + duration;

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { x: 0.15, y: 0.6 },
      colors,
      startVelocity: 45,
    });
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { x: 0.85, y: 0.6 },
      colors,
      startVelocity: 45,
    });
    confetti({
      particleCount: 120,
      spread: 100,
      origin: { x: 0.5, y: 0.5 },
      colors,
      startVelocity: 55,
    });

    const interval = setInterval(() => {
      if (Date.now() > end) {
        clearInterval(interval);
        return;
      }
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.6 },
        colors,
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.6 },
        colors,
      });
    }, 50);

    return () => clearInterval(interval);
  }, [gender]);

  useEffect(() => {
    if (fire) {
      const cleanup = fireConfetti();
      return cleanup;
    }
  }, [fire, fireConfetti]);

  return null;
}
