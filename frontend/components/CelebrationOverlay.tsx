"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import ConfettiTrigger from "./ConfettiTrigger";

interface CelebrationOverlayProps {
  show: boolean;
  gender: "pink" | "blue";
  recipientName: string;
  senderName: string;
  customMessage: string;
}

export default function CelebrationOverlay({
  show,
  gender,
  recipientName,
  senderName,
  customMessage,
}: CelebrationOverlayProps) {
  const isGirl = gender === "pink";

  return (
    <>
      <ConfettiTrigger gender={gender} fire={show} />
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{
              background: isGirl
                ? "radial-gradient(circle at center, rgba(255,182,217,0.95), rgba(214,51,132,0.9))"
                : "radial-gradient(circle at center, rgba(158,197,254,0.95), rgba(13,110,253,0.9))",
            }}
          >
            <motion.div
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                type: "spring",
                stiffness: 200,
                damping: 15,
                delay: 0.2,
              }}
              className="text-center text-white max-w-md"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.4, type: "spring", stiffness: 300 }}
                className="w-[200px] h-[267px] sm:w-[240px] sm:h-[320px] relative mx-auto mb-4"
              >
                <Image
                  src={`/assets/cupcake1-${isGirl ? "pink" : "blue"}.png`}
                  alt={isGirl ? "Girl reveal" : "Boy reveal"}
                  fill
                  className="object-contain drop-shadow-2xl"
                />
              </motion.div>

              <motion.h1
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-4xl sm:text-5xl font-bold font-heading mb-3 drop-shadow-lg"
              >
                It&apos;s a {isGirl ? "Girl" : "Boy"}!
              </motion.h1>

              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="text-xl text-white/90 mb-2"
              >
                Congratulations, {recipientName}!
              </motion.p>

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
                className="text-sm text-white/50"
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
