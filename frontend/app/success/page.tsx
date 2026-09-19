"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import Image from "next/image";
import QRCode from "qrcode";
import AuthGuard from "@/components/AuthGuard";
import PageTransition from "@/components/PageTransition";
import ShareButtons from "@/components/ShareButtons";
import { getCupcake, type CupcakePublic } from "@/lib/api";

export default function SuccessPage() {
  const pathname = usePathname();
  const shortCode = pathname?.split("/").pop() || "";
  const [cupcake, setCupcake] = useState<CupcakePublic | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const revealUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/r/${shortCode}`
      : "";

  useEffect(() => {
    if (!shortCode) {
      setError("No reveal code found.");
      setLoading(false);
      return;
    }

    async function load() {
      try {
        const data = await getCupcake(shortCode);
        setCupcake(data);

        const url = `${window.location.origin}/r/${shortCode}`;
        const dataUrl = await QRCode.toDataURL(url, {
          width: 256,
          margin: 2,
          color: { dark: "#d63384", light: "#ffffff" },
        });
        setQrDataUrl(dataUrl);
      } catch {
        setError("Could not load reveal details.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [shortCode]);

  if (!shortCode) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-gray-500">No reveal code provided.</p>
      </div>
    );
  }

  return (
    <AuthGuard>
      <PageTransition>
        <div className="min-h-[80vh] py-12">
          <div className="section-container max-w-lg text-center">
            {loading ? (
              <div className="flex items-center justify-center min-h-[40vh]">
                <div className="w-10 h-10 border-4 border-pink-light border-t-pink rounded-full animate-spin" />
              </div>
            ) : error ? (
              <div className="glass-card p-8">
                <p className="text-red-500">{error}</p>
              </div>
            ) : (
              <>
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", duration: 0.6 }}
                  className="mb-6"
                >
                  <div className="w-20 h-20 mx-auto rounded-full bg-gradient-brand flex items-center justify-center shadow-glow-pink">
                    <span className="text-white text-3xl">{"\u2713"}</span>
                  </div>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-3xl font-bold font-heading mb-2"
                >
                  Your Reveal is Ready!
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-gray-500 mb-8"
                >
                  Share this link with your loved ones so they can discover the
                  big surprise! We&apos;ve also emailed the link to you.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="glass-card p-6 mb-6"
                >
                  <div className="bg-gray-50 rounded-xl p-3 mb-4 break-all">
                    <code className="text-sm text-pink font-medium">
                      {revealUrl}
                    </code>
                  </div>
                  <ShareButtons url={revealUrl} />
                </motion.div>

                {qrDataUrl && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="glass-card p-6"
                  >
                    <p className="text-sm text-gray-500 mb-3">
                      Or scan this QR code:
                    </p>
                    <Image
                      src={qrDataUrl}
                      alt="QR Code"
                      width={180}
                      height={180}
                      className="mx-auto rounded-lg"
                    />
                  </motion.div>
                )}

                {cupcake?.scheduledRevealAt && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="mt-6 glass-card p-4"
                  >
                    <p className="text-sm text-gray-500">
                      Scheduled reveal:{" "}
                      <strong className="text-purple">
                        {new Date(cupcake.scheduledRevealAt).toLocaleString()}
                      </strong>
                    </p>
                  </motion.div>
                )}

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7 }}
                  className="mt-6 text-xs text-gray-400"
                >
                  This link will expire in 30 days.
                </motion.p>
              </>
            )}
          </div>
        </div>
      </PageTransition>
    </AuthGuard>
  );
}
