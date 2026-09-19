"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import type { Gender } from "@/lib/api";
import { getDesignPrefix } from "@/lib/design";

interface GenderSelectorProps {
  value: Gender | null;
  onChange: (gender: Gender) => void;
  designId?: string;
}

const singleOptions: { gender: Gender; label: string; emoji: string; color: string; glow: string }[] = [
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

const twinsOptions: { gender: Gender; label: string; emoji: string; color: string; glow: string }[] = [
  {
    gender: "twin-pink",
    label: "Twin Girls!",
    emoji: "\uD83C\uDF80\uD83C\uDF80",
    color: "border-pink shadow-glow-pink",
    glow: "from-pink/20 to-pink-light/20",
  },
  {
    gender: "twin-blue",
    label: "Twin Boys!",
    emoji: "\uD83D\uDC99\uD83D\uDC99",
    color: "border-blue shadow-glow-blue",
    glow: "from-blue/20 to-blue-light/20",
  },
  {
    gender: "twin-mixed",
    label: "One of Each!",
    emoji: "\uD83C\uDF80\uD83D\uDC99",
    color: "border-purple shadow-glow-purple",
    glow: "from-pink/20 to-blue-light/20",
  },
];

function OptionButton({
  opt,
  selected,
  onClick,
  designId,
}: {
  opt: (typeof singleOptions)[0];
  selected: boolean;
  onClick: () => void;
  designId?: string;
}) {
  const isTwin = opt.gender.startsWith("twin-");
  const cupcakeColor = opt.gender === "blue" || opt.gender === "twin-blue"
    ? "blue"
    : "pink";
  const prefix = getDesignPrefix(designId);

  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={`relative rounded-2xl p-5 transition-all duration-300 text-center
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
          <span className="text-white text-sm font-bold">{"\u2713"}</span>
        </motion.div>
      )}
      <div className={`mx-auto mb-2 relative flex items-center justify-center gap-1 ${isTwin ? "h-16" : "h-20"}`}>
        <div className={`relative ${isTwin ? "w-14 h-14" : "w-20 h-20"}`}>
          <Image
            src={`/assets/${prefix}-${cupcakeColor}.png`}
            alt={opt.label}
            fill
            className="object-contain"
          />
        </div>
        {isTwin && opt.gender !== "twin-mixed" && (
          <div className="relative w-14 h-14">
            <Image
              src={`/assets/${prefix}-${cupcakeColor}.png`}
              alt=""
              fill
              className="object-contain"
            />
          </div>
        )}
        {opt.gender === "twin-mixed" && (
          <div className="relative w-14 h-14">
            <Image
              src={`/assets/${prefix}-blue.png`}
              alt=""
              fill
              className="object-contain"
            />
          </div>
        )}
      </div>
      <span className="text-2xl mb-1 block">{opt.emoji}</span>
      <span
        className={`font-heading font-bold text-base ${
          selected
            ? opt.gender.includes("pink") || opt.gender === "twin-mixed"
              ? "text-pink"
              : "text-blue"
            : "text-gray-700"
        }`}
      >
        {opt.label}
      </span>
    </motion.button>
  );
}

export default function GenderSelector({ value, onChange, designId }: GenderSelectorProps) {
  return (
    <div className="space-y-6">
      {/* Single */}
      <div>
        <p className="text-sm font-medium text-gray-500 mb-3">
          Single Baby &mdash; <span className="text-pink font-bold">$9.99</span>
        </p>
        <div className="grid grid-cols-2 gap-4">
          {singleOptions.map((opt) => (
            <OptionButton
              key={opt.gender}
              opt={opt}
              selected={value === opt.gender}
              onClick={() => onChange(opt.gender)}
              designId={designId}
            />
          ))}
        </div>
      </div>

      {/* Twins */}
      <div>
        <p className="text-sm font-medium text-gray-500 mb-3">
          Twins &mdash; <span className="text-purple font-bold">$12.99</span>
        </p>
        <div className="grid grid-cols-3 gap-3">
          {twinsOptions.map((opt) => (
            <OptionButton
              key={opt.gender}
              opt={opt}
              selected={value === opt.gender}
              onClick={() => onChange(opt.gender)}
              designId={designId}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
