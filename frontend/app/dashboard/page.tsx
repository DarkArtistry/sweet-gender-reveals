"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import AuthGuard from "@/components/AuthGuard";
import PageTransition from "@/components/PageTransition";
import CupcakeCard from "@/components/CupcakeCard";
import { getUserCupcakes, type CupcakeOwned } from "@/lib/api";
import { useToast } from "@/lib/hooks/useToast";

export default function DashboardPage() {
  const [cupcakes, setCupcakes] = useState<CupcakeOwned[]>([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  const loaded = useRef(false);

  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;

    async function load() {
      try {
        const data = await getUserCupcakes();
        setCupcakes(data);
      } catch {
        toast.error("Failed to load your reveals.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [toast]);

  return (
    <AuthGuard>
      <PageTransition>
        <div className="min-h-[80vh] py-10">
          <div className="section-container max-w-3xl">
            <div className="flex items-center justify-between mb-8">
              <motion.h1
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-2xl sm:text-3xl font-bold font-heading"
              >
                My <span className="text-gradient-brand">Reveals</span>
              </motion.h1>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Link href="/create" className="btn-brand !px-5 !py-2 !text-sm">
                  + New Reveal
                </Link>
              </motion.div>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="glass-card p-5 h-20 animate-pulse bg-gray-100/50"
                  />
                ))}
              </div>
            ) : cupcakes.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card-lg p-12 text-center"
              >
                <div className="text-5xl mb-4">\uD83E\uDDC1</div>
                <h2 className="text-xl font-bold font-heading mb-2">
                  No Reveals Yet
                </h2>
                <p className="text-gray-500 mb-6">
                  Create your first virtual cupcake gender reveal!
                </p>
                <Link href="/create" className="btn-brand">
                  Create a Reveal
                </Link>
              </motion.div>
            ) : (
              <div className="space-y-3">
                {cupcakes.map((cupcake, i) => (
                  <CupcakeCard
                    key={cupcake.shortCode}
                    cupcake={cupcake}
                    index={i}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </PageTransition>
    </AuthGuard>
  );
}
