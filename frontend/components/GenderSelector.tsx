"use client";

import { motion } from "framer-motion";
import Image from "next/image";

interface GenderSelectorProps {
  value: "pink" | "blue" | null;
  onChange: (gender: "pink" | "blue") => void;
}

const options: { gender: "pink" | "blue"; label: string; emoji: string; color: string; glow: string }[] = [
  {
    gender: "pink",
    label: "It\u2019s a Girl!",
    emoji: "\uD83C\uDF80",
    color: "border-pink shadow-glow-pink",
    glow: "from-pink/20 to-pink-light/20",
  },
  {
    gender: "blue",
    label: "It\u2019s a Boy!",
    emoji: "\uD83D\uDC99",
    color: "border-blue shadow-glow-blue",
    glow: "from-blue/20 to-blue-light/20",
  },
];

export default function GenderSelector({ value, onChange }: GenderSelectorProps) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6">
      {options.map((opt) => {
        const selected = value === opt.gender;
        return (
          <motion.button
            key={opt.gender}
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onChange(opt.gender)}
            className={`relative rounded-2xl p-6 transition-all duration-300 text-center
              ${
                selected
                  ? `${opt.color} border-4 bg-gradient-to-br ${opt.glow}`
                  : "border-2 border-gray-200 bg-white hover:border-gray-300"
              }`}
          >
            {selected && (
              <motion.div
                layoutId="gender-check"
                className="absolute top-3 right-3 w-7 h-7 rounded-full bg-gradient-brand flex items-center justify-center"
              >
                <span className="text-white text-sm font-bold">\u2713</span>
              </motion.div>
            )}
            <div className="w-20 h-20 mx-auto mb-3 relative">
              <Image
                src={`/assets/cupcake1-${opt.gender === "pink" ? "pink" : "blue"}.png`}
                alt={opt.label}
                fill
                className="object-contain"
              />
            </div>
            <span className="text-3xl mb-2 block">{opt.emoji}</span>
            <span
              className={`font-heading font-bold text-lg ${
                selected
                  ? opt.gender === "pink"
                    ? "text-pink"
                    : "text-blue"
                  : "text-gray-700"
              }`}
            >
              {opt.label}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
