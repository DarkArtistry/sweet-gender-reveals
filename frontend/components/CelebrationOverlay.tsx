"use client";

import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import ConfettiTrigger from "./ConfettiTrigger";
import type { Gender } from "@/lib/api";
import { getDesignPrefix } from "@/lib/design";

interface CelebrationOverlayProps {
  show: boolean;
  gender: Gender;
  recipientName: string;
  senderName: string;
  customMessage: string;
  designId?: string;
}

function getRevealInfo(gender: Gender) {
  switch (gender) {
    case "pink":
      return { title: "It\u2019s a Girl!", color: "pink", isGirl: true, isTwins: false };
    case "blue":
      return { title: "It\u2019s a Boy!", color: "blue", isGirl: false, isTwins: false };
    case "twin-pink":
      return { title: "It\u2019s Twin Girls!", color: "pink", isGirl: true, isTwins: true };
    case "twin-blue":
      return { title: "It\u2019s Twin Boys!", color: "blue", isGirl: false, isTwins: true };
    case "twin-mixed":
      return { title: "It\u2019s a Girl and a Boy!", color: "mixed", isGirl: true, isTwins: true };
    default:
      return { title: "Surprise!", color: "pink", isGirl: true, isTwins: false };
  }
}

// Generate deterministic sparkle positions for the celebration background
function useSparkles(count: number) {
  return useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${10 + (i * 37) % 80}%`,
      top: `${5 + (i * 53) % 85}%`,
      size: 2 + (i % 3) * 2,
      delay: (i * 0.3) % 2.5,
      duration: 2 + (i % 3),
    }));
  }, [count]);
}

export default function CelebrationOverlay({
  show,
  gender,
  recipientName,
  senderName,
  customMessage,
  designId,
}: CelebrationOverlayProps) {
  const info = getRevealInfo(gender);
  const prefix = getDesignPrefix(designId);
  const sparkles = useSparkles(12);

  // For confetti, use "pink" for girl/twin-pink/twin-mixed, "blue" for boy/twin-blue
  const confettiGender = gender === "blue" || gender === "twin-blue" ? "blue" : "pink";

  return (
    <>
      <ConfettiTrigger gender={confettiGender as "pink" | "blue"} fire={show} />
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{
              background: info.color === "blue"
                ? "radial-gradient(ellipse at 50% 40%, rgba(158,197,254,0.97), rgba(13,110,253,0.92))"
                : info.color === "mixed"
                ? "radial-gradient(ellipse at 30% 40%, rgba(255,182,217,0.97), rgba(111,66,193,0.92) 50%, rgba(13,110,253,0.92))"
                : "radial-gradient(ellipse at 50% 40%, rgba(255,182,217,0.97), rgba(214,51,132,0.92))",
            }}
          >
            {/* Floating sparkle particles */}
            {sparkles.map((s) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [0, 0.9, 0],
                  scale: [0.5, 1.2, 0.5],
                }}
                transition={{
                  duration: s.duration,
                  repeat: Infinity,
                  delay: s.delay + 0.5,
                  ease: "easeInOut",
                }}
                className="absolute rounded-full pointer-events-none"
                style={{
                  left: s.left,
                  top: s.top,
                  width: s.size,
                  height: s.size,
                  background: "rgba(255,255,255,0.8)",
                  boxShadow: "0 0 6px rgba(255,255,255,0.5)",
                }}
              />
            ))}

            <motion.div
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                type: "spring",
                stiffness: 200,
                damping: 15,
                delay: 0.2,
              }}
              className="text-center text-white max-w-md relative"
            >
              {/* Pulsing glow behind cupcake */}
              <motion.div
                animate={{ opacity: [0.3, 0.6, 0.3], scale: [0.9, 1.05, 0.9] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="absolute left-1/2 top-16 -translate-x-1/2 w-[280px] h-[280px] sm:w-[340px] sm:h-[340px] rounded-full pointer-events-none"
                style={{
                  background: "radial-gradient(circle, rgba(255,255,255,0.25) 0%, transparent 70%)",
                }}
              />

              {/* Cupcake image(s) */}
              {info.isTwins && info.color === "mixed" ? (
                /* Twins - one of each: show both cupcakes */
                <div className="flex items-center justify-center gap-2 mb-4">
                  <motion.div
                    initial={{ scale: 0, x: 20 }}
                    animate={{ scale: 1, x: 0 }}
                    transition={{ delay: 0.4, type: "spring", stiffness: 300 }}
                    className="w-[140px] h-[187px] sm:w-[170px] sm:h-[227px] relative"
                  >
                    <Image
                      src={`/assets/${prefix}-pink.png`}
                      alt="Girl"
                      fill
                      className="object-contain drop-shadow-2xl"
                    />
                  </motion.div>
                  <motion.div
                    initial={{ scale: 0, x: -20 }}
                    animate={{ scale: 1, x: 0 }}
                    transition={{ delay: 0.5, type: "spring", stiffness: 300 }}
                    className="w-[140px] h-[187px] sm:w-[170px] sm:h-[227px] relative"
                  >
                    <Image
                      src={`/assets/${prefix}-blue.png`}
                      alt="Boy"
                      fill
                      className="object-contain drop-shadow-2xl"
                    />
                  </motion.div>
                </div>
              ) : info.isTwins ? (
                /* Twins - same gender: show two cupcakes of same color */
                <div className="flex items-center justify-center gap-2 mb-4">
                  <motion.div
                    initial={{ scale: 0, x: 20 }}
                    animate={{ scale: 1, x: 0 }}
                    transition={{ delay: 0.4, type: "spring", stiffness: 300 }}
                    className="w-[140px] h-[187px] sm:w-[170px] sm:h-[227px] relative"
                  >
                    <Image
                      src={`/assets/${prefix}-${info.color}.png`}
                      alt="Twin 1"
                      fill
                      className="object-contain drop-shadow-2xl"
                    />
                  </motion.div>
                  <motion.div
                    initial={{ scale: 0, x: -20 }}
                    animate={{ scale: 1, x: 0 }}
                    transition={{ delay: 0.5, type: "spring", stiffness: 300 }}
                    className="w-[140px] h-[187px] sm:w-[170px] sm:h-[227px] relative"
                  >
                    <Image
                      src={`/assets/${prefix}-${info.color}.png`}
                      alt="Twin 2"
                      fill
                      className="object-contain drop-shadow-2xl"
                    />
                  </motion.div>
                </div>
              ) : (
                /* Single baby */
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.4, type: "spring", stiffness: 300 }}
                  className="w-[200px] h-[267px] sm:w-[240px] sm:h-[320px] relative mx-auto mb-4"
                >
                  <Image
                    src={`/assets/${prefix}-${info.color}.png`}
                    alt={info.title}
                    fill
                    className="object-contain drop-shadow-2xl"
                  />
                </motion.div>
              )}

              <motion.h1
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-4xl sm:text-5xl font-bold font-heading mb-3"
                style={{ textShadow: "0 2px 20px rgba(0,0,0,0.15)" }}
              >
                {info.title}
              </motion.h1>

              {recipientName ? (
                <motion.p
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.8 }}
                  className="text-xl text-white/90 mb-2"
                >
                  Congratulations, {recipientName}!
                </motion.p>
              ) : null}

              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1.0 }}
                className="text-base text-white/70 mb-6"
              >
                With love from {senderName}
              </motion.p>

              {customMessage && (
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 1.2 }}
                  className="bg-white/20 backdrop-blur-sm rounded-2xl px-6 py-4 mb-6"
                  style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3)" }}
                >
                  <p className="text-white/90 italic">
                    &ldquo;{customMessage}&rdquo;
                  </p>
                </motion.div>
              )}

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2 }}
                className="text-sm text-white/40 tracking-wide"
              >
                sweetgenderreveals.com
              </motion.p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
