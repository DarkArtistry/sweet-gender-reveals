"use client";

import { useMemo } from "react";

function generateStars(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: `${(i * 31.7) % 100}%`,
    top: `${(i * 47.3) % 100}%`,
    size: 3 + (i % 5) * 2,
    opacity: 0.4 + (i % 4) * 0.15,
    duration: 2.5 + (i % 4) * 1.2,
    delay: (i * 0.5) % 4,
    color: i % 3 === 0 ? "255,215,0" : i % 3 === 1 ? "214,51,132" : "111,66,193",
  }));
}

export default function StarsBackground() {
  const stars = useMemo(() => generateStars(50), []);

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden"
      style={{ zIndex: 0 }}
      aria-hidden="true"
    >
      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute"
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
            borderRadius: "50%",
            background: `rgba(${star.color}, ${star.opacity})`,
            boxShadow: `0 0 ${star.size * 4}px ${star.size}px rgba(${star.color}, ${star.opacity * 0.4})`,
            animation: `twinkle ${star.duration}s ease-in-out ${star.delay}s infinite`,
          }}
        />
      ))}

      <style jsx>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.2; transform: scale(0.6); }
          50% { opacity: 1; transform: scale(1.3); }
        }
      `}</style>
    </div>
  );
}
