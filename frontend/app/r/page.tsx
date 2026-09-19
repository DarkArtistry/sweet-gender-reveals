"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { usePathname } from "next/navigation";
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
import { getDesignPrefix } from "@/lib/design";

type RevealState =
  | "loading"
  | "error"
  | "expired"
  | "scheduled"
  | "ready"
  | "interacting"
  | "revealing"
  | "celebrating";

// Thresholds for scratch reveal
const CELEBRATION_THRESHOLD = 0.55; // 55% — show celebration overlay
const MIN_DIRECTION_CHANGES = 5;    // Require 5 left/right direction switches

// Map gender to the cupcake color shown behind the scratch layer
function getCupcakeColor(gender: string): "pink" | "blue" {
  if (gender === "blue" || gender === "twin-blue") return "blue";
  return "pink";
}

export default function RevealPage() {
  const pathname = usePathname();
  const shortCode = pathname?.split("/").pop() || "";
  const { isMobile } = useDeviceType();

  const [state, setState] = useState<RevealState>("loading");
  const [cupcake, setCupcake] = useState<CupcakePublic | null>(null);
  const [revealData, setRevealData] = useState<RevealResponse | null>(null);
  const [error, setError] = useState("");
  const [scratchProgress, setScratchProgress] = useState(0);
  const [imagesReady, setImagesReady] = useState(false);

  // Refs for scratch tracking
  const revealCalled = useRef(false);
  const revealFetching = useRef(false);
  const revealDataRef = useRef<RevealResponse | null>(null);
  const scratchProgressRef = useRef(0);
  const celebrationTriggered = useRef(false);
  const directionChangesRef = useRef(0);

  // Preload cupcake images for the selected design before allowing interaction
  const designPrefix = getDesignPrefix(cupcake?.designId);
  useEffect(() => {
    if (!designPrefix) return;
    const srcs = [
      `/assets/${designPrefix}-default.png`,
      `/assets/${designPrefix}-pink.png`,
      `/assets/${designPrefix}-blue.png`,
    ];
    let loaded = 0;
    srcs.forEach((src) => {
      const img = new window.Image();
      img.onload = () => {
        loaded++;
        if (loaded === srcs.length) setImagesReady(true);
      };
      img.onerror = () => {
        loaded++;
        if (loaded === srcs.length) setImagesReady(true);
      };
      img.src = src;
    });
  }, [designPrefix]);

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
          // Immediately fetch gender so colored cupcake is ready behind scratch
          if (!revealFetching.current && !revealCalled.current) {
            revealFetching.current = true;
            revealCupcake(shortCode)
              .then((result) => {
                revealCalled.current = true;
                setRevealData(result);
                revealDataRef.current = result;
              })
              .catch(() => {
                revealFetching.current = false;
              });
          }
        }
      } catch (err) {
        if (err instanceof ApiError && err.status === 402) {
          setError("This reveal is not ready yet. Payment may still be processing.");
        } else if (err instanceof ApiError && err.status === 410) {
          setError("This reveal link has expired.");
          setState("expired");
          return;
        } else {
          setError("Could not load this reveal. It may not exist.");
        }
        setState("error");
      }
    }
    load();
  }, [shortCode]);

  // Immediate reveal for mobile shake (shows spinner, then celebration)
  const doReveal = useCallback(async () => {
    if (!shortCode) return;

    // If reveal data was already pre-fetched, go straight to celebration
    if (revealDataRef.current) {
      setState("celebrating");
      return;
    }

    if (revealCalled.current) return;
    revealCalled.current = true;
    setState("revealing");

    try {
      const result = await revealCupcake(shortCode);
      setRevealData(result);
      revealDataRef.current = result;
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

  // Track direction changes from ScratchCanvas
  const handleDirectionChanges = useCallback((count: number) => {
    directionChangesRef.current = count;
  }, []);

  // Handle scratch progress — require direction changes + progress for celebration
  const handleScratchProgress = useCallback(
    (p: number) => {
      setScratchProgress(p);
      scratchProgressRef.current = p;

      // Transition to interacting state on first scratch
      if (p > 0.01 && state === "ready") {
        setState("interacting");
      }

      // Show celebration when: enough scratched + enough direction changes + API returned
      if (
        p >= CELEBRATION_THRESHOLD &&
        directionChangesRef.current >= MIN_DIRECTION_CHANGES &&
        revealDataRef.current &&
        !celebrationTriggered.current
      ) {
        celebrationTriggered.current = true;
        setState("celebrating");
      }
    },
    [state]
  );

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

        {(state === "loading" || (state === "ready" && !imagesReady)) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center"
          >
            <div className="w-12 h-12 border-4 border-pink-light border-t-pink rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-500">Loading your surprise...</p>
          </motion.div>
        )}

        {(state === "error" || state === "expired") && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card-lg p-8 text-center max-w-md"
          >
            <div className="text-4xl mb-4">{state === "expired" ? "\u231B" : "\uD83D\uDE1E"}</div>
            <h2 className="text-xl font-bold font-heading mb-2">
              {state === "expired" ? "Link Expired" : "Oops!"}
            </h2>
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
              A Sweet Surprise Awaits!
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
          cupcake && imagesReady && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center max-w-md w-full"
            >
              <h2 className="text-2xl sm:text-3xl font-bold font-heading mb-1">
                A Sweet Surprise!
              </h2>
              <p className="text-gray-500 mb-6">
                From {cupcake.senderName}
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
                  {/* Layer 1: Mystery shimmer (visible through scratched areas before color reveal) */}
                  <div className="absolute inset-0 bg-gradient-to-br from-pink-200/50 via-purple-100/40 to-blue-200/50 z-0" />

                  {/* Layer 2: Colored cupcake (appears after API returns — visible through scratches) */}
                  {revealData && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                      className="absolute inset-0 z-[1]"
                    >
                      <Image
                        src={`/assets/${designPrefix}-${getCupcakeColor(revealData.gender)}.png`}
                        alt="Revealed cupcake"
                        fill
                        className="object-contain"
                      />
                    </motion.div>
                  )}

                  {/* Layer 3: Scratch canvas cover — scratch to reveal what's underneath */}
                  <div className="absolute inset-0 z-[2]">
                    <ScratchCanvas
                      coverSrc={`/assets/${designPrefix}-default.png`}
                      width={300}
                      height={400}
                      onProgress={handleScratchProgress}
                      onThresholdReached={() => {}}
                      onDirectionChanges={handleDirectionChanges}
                      threshold={1}
                      disabled={false}
                    />
                  </div>

                  {/* Mobile shake spinner overlay */}
                  {state === "revealing" && (
                    <div className="absolute inset-0 z-[3] bg-white/60 backdrop-blur-sm flex items-center justify-center rounded-2xl">
                      <div className="w-10 h-10 border-4 border-pink-light border-t-pink rounded-full animate-spin" />
                    </div>
                  )}
                </div>

                {/* Progress bar — visible on all devices while scratching */}
                {state === "interacting" && (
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

              {state === "ready" && (
                <motion.p
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-sm text-purple font-medium"
                >
                  Scratch the cupcake to reveal the gender!
                </motion.p>
              )}

              {/* Mobile: shake as secondary option */}
              {isMobile && (state === "ready" || state === "interacting") && (
                <div className="mt-4">
                  <p className="text-xs text-gray-400 mb-2">or</p>
                  <ShakeDetector onShake={doReveal} disabled={false} />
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
            designId={cupcake?.designId}
          />
        )}
      </div>
    </div>
  );
}
