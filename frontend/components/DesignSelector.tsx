"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { DESIGNS } from "@/lib/design";

interface DesignSelectorProps {
  value: string;
  onChange: (designId: string) => void;
}

export default function DesignSelector({ value, onChange }: DesignSelectorProps) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {DESIGNS.map((design) => {
        const selected = value === design.id;
        return (
          <motion.button
            key={design.id}
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onChange(design.id)}
            className={`relative rounded-2xl p-4 transition-all duration-300 text-center
              ${
                selected
                  ? "border-4 border-pink shadow-glow-pink bg-gradient-to-br from-pink/10 to-pink-light/10"
                  : "border-2 border-gray-200 bg-white hover:border-gray-300"
              }`}
          >
            {selected && (
              <motion.div
                layoutId="design-check"
                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-gradient-brand flex items-center justify-center"
              >
                <span className="text-white text-xs font-bold">{"\u2713"}</span>
              </motion.div>
            )}
            <div className="w-16 h-20 sm:w-20 sm:h-24 relative mx-auto mb-2">
              <Image
                src={design.preview}
                alt={design.label}
                fill
                className="object-contain"
              />
            </div>
            <span
              className={`font-heading font-bold text-sm ${
                selected ? "text-pink" : "text-gray-700"
              }`}
            >
              {design.label}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
