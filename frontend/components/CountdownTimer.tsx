"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

interface CountdownTimerProps {
  targetDate: string;
  onComplete: () => void;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getTimeLeft(targetMs: number): TimeLeft | null {
  const diff = targetMs - Date.now();
  if (diff <= 0) return null;

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function TimeUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="glass-card px-4 py-3 text-center min-w-[70px]">
      <motion.div
        key={value}
        initial={{ y: -8, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-2xl sm:text-3xl font-bold font-heading text-gradient-brand"
      >
        {String(value).padStart(2, "0")}
      </motion.div>
      <div className="text-[10px] uppercase tracking-wider text-gray-400 mt-1">
        {label}
      </div>
    </div>
  );
}

export default function CountdownTimer({
  targetDate,
  onComplete,
}: CountdownTimerProps) {
  const targetMs = useMemo(() => new Date(targetDate).getTime(), [targetDate]);
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(
    getTimeLeft(targetMs)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      const tl = getTimeLeft(targetMs);
      setTimeLeft(tl);
      if (!tl) {
        clearInterval(interval);
        onComplete();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [targetMs, onComplete]);

  if (!timeLeft) return null;

  return (
    <div className="text-center">
      <p className="text-lg font-heading font-bold text-purple mb-4">
        Reveal Scheduled For
      </p>
      <p className="text-sm text-gray-500 mb-4">
        {new Date(targetMs).toLocaleString(undefined, {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        })}
      </p>
      <div className="flex items-center justify-center gap-2 sm:gap-3">
        <TimeUnit value={timeLeft.days} label="Days" />
        <span className="text-2xl font-bold text-gray-300">:</span>
        <TimeUnit value={timeLeft.hours} label="Hours" />
        <span className="text-2xl font-bold text-gray-300">:</span>
        <TimeUnit value={timeLeft.minutes} label="Min" />
        <span className="text-2xl font-bold text-gray-300">:</span>
        <TimeUnit value={timeLeft.seconds} label="Sec" />
      </div>
    </div>
  );
}
