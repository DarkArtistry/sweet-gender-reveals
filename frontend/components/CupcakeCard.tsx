"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { CupcakeOwned } from "@/lib/api";
import { useToast } from "@/lib/hooks/useToast";

interface CupcakeCardProps {
  cupcake: CupcakeOwned;
  index: number;
}

export default function CupcakeCard({ cupcake, index }: CupcakeCardProps) {
  const toast = useToast();
  const revealUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/r/${cupcake.shortCode}`
      : "";

  const isPending = cupcake.paymentStatus !== "completed";

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(revealUrl);
      toast.success("Link copied!");
    } catch {
      toast.error("Failed to copy.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className="glass-card p-5 flex flex-col sm:flex-row sm:items-center gap-4"
    >
      {/* Status dot + info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              cupcake.isRevealed
                ? "bg-green-400"
                : isPending
                ? "bg-yellow-400"
                : "bg-pink"
            }`}
          />
          <span className="font-heading font-bold text-base truncate">
            {cupcake.recipientName ? `For ${cupcake.recipientName}` : `From ${cupcake.senderName}`}
          </span>
        </div>
        <p className="text-sm text-gray-500">
          {cupcake.recipientName ? `From ${cupcake.senderName}` : cupcake.shortCode}
          {cupcake.scheduledRevealAt && (
            <>
              {" \u00b7 "}
              Scheduled:{" "}
              {new Date(cupcake.scheduledRevealAt).toLocaleDateString()}
            </>
          )}
        </p>
        <p className="text-xs text-gray-400 mt-1">
          {cupcake.isRevealed
            ? `Revealed ${
                cupcake.gender === "pink" ? "\uD83C\uDF80 Girl"
                : cupcake.gender === "blue" ? "\uD83D\uDC99 Boy"
                : cupcake.gender === "twin-pink" ? "\uD83C\uDF80\uD83C\uDF80 Twin Girls"
                : cupcake.gender === "twin-blue" ? "\uD83D\uDC99\uD83D\uDC99 Twin Boys"
                : cupcake.gender === "twin-mixed" ? "\uD83C\uDF80\uD83D\uDC99 Twins"
                : ""
              }`
            : isPending
            ? "Payment pending"
            : "Awaiting reveal"}
          {" \u00b7 "}
          {cupcake.shortCode}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {!isPending && (
          <>
            <button
              onClick={copyLink}
              className="text-xs font-medium px-3 py-1.5 rounded-lg bg-pink-light/30 text-pink hover:bg-pink-light/50 transition-colors"
            >
              Copy Link
            </button>
            <Link
              href={`/success/${cupcake.shortCode}`}
              className="text-xs font-medium px-3 py-1.5 rounded-lg bg-purple/10 text-purple hover:bg-purple/20 transition-colors"
            >
              Share
            </Link>
          </>
        )}
      </div>
    </motion.div>
  );
}
