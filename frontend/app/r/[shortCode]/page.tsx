"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import Image from "next/image";
import {
  getCupcake,
  revealCupcake,
  type CupcakePublic,
  type RevealResponse,
  ApiError,
} from "@/lib/api";
import { useDeviceType } from "@/lib/hooks/useDeviceType";
import ScratchCanvas from "@/components/ScratchCanvas";
import ShakeDetector from "@/components/ShakeDetector";
import CountdownTimer from "@/components/CountdownTimer";
import CelebrationOverlay from "@/components/CelebrationOverlay";
import Logo from "@/components/Logo";

type RevealState =
  | "loading"
  | "error"
  | "scheduled"
  | "ready"
  | "interacting"
  | "revealing"
  | "celebrating";

export default function RevealPage() {
  const params = useParams();
  const shortCode = params?.shortCode as string;
  const { isMobile } = useDeviceType();

  const [state, setState] = useState<RevealState>("loading");
  const [cupcake, setCupcake] = useState<CupcakePublic | null>(null);
  const [revealData, setRevealData] = useState<RevealResponse | null>(null);
  const [error, setError] = useState("");
  const [scratchProgress, setScratchProgress] = useState(0);
  const revealCalled = useRef(false);

  useEffect(() => {
    if (!shortCode) {
      setError("No reveal code found.");
      setState("error");
      return;
    }

    async function load() {
      try {
        const data = await getCupcake(shortCode);
        setCupcake(data);

        if (
          data.scheduledRevealAt &&
          new Date(data.scheduledRevealAt) > new Date()
        ) {
          setState("scheduled");
        } else {
          setState("ready");
        }
      } catch (err) {
        if (err instanceof ApiError && err.status === 402) {
          setError("This reveal is not ready yet. Payment may still be processing.");
        } else {
          setError("Could not load this reveal. It may not exist.");
        }
        setState("error");
      }
    }
    load();
  }, [shortCode]);

  const doReveal = useCallback(async () => {
    if (revealCalled.current || !shortCode) return;
    revealCalled.current = true;
    setState("revealing");

    try {
      const result = await revealCupcake(shortCode);
      setRevealData(result);
      setTimeout(() => setState("celebrating"), 500);
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setState("scheduled");
      } else {
        setError("Failed to reveal. Please try again.");
        setState("error");
      }
      revealCalled.current = false;
    }
  }, [shortCode]);

  const handleCountdownComplete = useCallback(() => {
    setState("ready");
  }, []);

  if (!shortCode) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-light">
        <p className="text-gray-500">Invalid reveal link.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-light relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-10 left-10 w-60 h-60 bg-pink-light/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-60 h-60 bg-blue-light/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-purple/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-8">
        <Logo size={48} className="mb-6" />

        {state === "loading" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center"
          >
            <div className="w-12 h-12 border-4 border-pink-light border-t-pink rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-500">Loading your surprise...</p>
          </motion.div>
        )}

        {state === "error" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card-lg p-8 text-center max-w-md"
          >
            <div className="text-4xl mb-4">{"\uD83D\uDE1E"}</div>
            <h2 className="text-xl font-bold font-heading mb-2">Oops!</h2>
            <p className="text-gray-500">{error}</p>
          </motion.div>
        )}

        {state === "scheduled" && cupcake?.scheduledRevealAt && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card-lg p-8 text-center max-w-lg"
          >
            <div className="text-4xl mb-4">{"\u23F3"}</div>
            <h2 className="text-2xl font-bold font-heading mb-2">
              Hey {cupcake.recipientName}!
            </h2>
            <p className="text-gray-500 mb-6">
              {cupcake.senderName} has a surprise for you, but you&apos;ll have
              to wait just a little longer...
            </p>
            <CountdownTimer
              targetDate={cupcake.scheduledRevealAt}
              onComplete={handleCountdownComplete}
            />
          </motion.div>
        )}

        {(state === "ready" || state === "interacting" || state === "revealing") &&
          cupcake && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center max-w-md w-full"
            >
              <h2 className="text-2xl sm:text-3xl font-bold font-heading mb-1">
                Hey {cupcake.recipientName}!
              </h2>
              <p className="text-gray-500 mb-6">
                {cupcake.senderName} has a sweet surprise for you
              </p>

              {cupcake.customMessage && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="glass-card px-5 py-3 mb-6 inline-block"
                >
                  <p className="text-gray-600 italic text-sm">
                    &ldquo;{cupcake.customMessage}&rdquo;
                  </p>
                </motion.div>
              )}

              <div className="relative inline-block mb-6">
                <div className="w-[260px] h-[347px] sm:w-[300px] sm:h-[400px] relative mx-auto rounded-2xl overflow-hidden">
                  <Image
                    src={
                      revealData
                        ? `/assets/cupcake1-${revealData.gender === "pink" ? "pink" : "blue"}.png`
                        : "/assets/cupcake1-default.png"
                    }
                    alt="Cupcake"
                    fill
                    className="object-contain"
                  />

                  {!isMobile && (
                    <div className="absolute inset-0">
                      <ScratchCanvas
                        coverSrc="/assets/cupcake1-default.png"
                        width={300}
                        height={400}
                        onProgress={(p) => {
                          setScratchProgress(p);
                          if (p > 0.01 && state === "ready") {
                            setState("interacting");
                          }
                        }}
                        onThresholdReached={doReveal}
                        disabled={false}
                      />
                    </div>
                  )}

                  {state === "revealing" && (
                    <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center rounded-2xl">
                      <div className="w-10 h-10 border-4 border-pink-light border-t-pink rounded-full animate-spin" />
                    </div>
                  )}
                </div>

                {!isMobile && state === "interacting" && (
                  <div className="mt-3 w-full max-w-[300px] mx-auto">
                    <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-brand rounded-full"
                        animate={{ width: `${Math.min(scratchProgress * 100, 100)}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      Keep scratching... {Math.round(scratchProgress * 100)}%
                    </p>
                  </div>
                )}
              </div>

              {!isMobile && state === "ready" && (
                <motion.p
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-sm text-purple font-medium"
                >
                  Scratch the cupcake to reveal the gender!
                </motion.p>
              )}

              {isMobile && (
                <div className="mt-2">
                  <ShakeDetector onShake={doReveal} disabled={state === "revealing"} />
                </div>
              )}
            </motion.div>
          )}

        {state === "celebrating" && revealData && (
          <CelebrationOverlay
            show={true}
            gender={revealData.gender}
            recipientName={revealData.recipientName}
            senderName={revealData.senderName}
            customMessage={revealData.customMessage}
          />
        )}
      </div>
    </div>
  );
}
