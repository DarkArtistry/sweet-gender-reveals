"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import AuthGuard from "@/components/AuthGuard";
import PageTransition from "@/components/PageTransition";
import GenderSelector from "@/components/GenderSelector";
import DateTimePicker from "@/components/DateTimePicker";
import { useToast } from "@/lib/hooks/useToast";
import { createCupcake } from "@/lib/api";

export default function CreatePage() {
  const [gender, setGender] = useState<"pink" | "blue" | null>(null);
  const [recipientName, setRecipientName] = useState("");
  const [senderName, setSenderName] = useState("");
  const [customMessage, setCustomMessage] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [scheduledRevealAt, setScheduledRevealAt] = useState("");
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!gender) {
      toast.error("Please select a gender.");
      return;
    }
    if (!recipientName.trim()) {
      toast.error("Recipient name is required.");
      return;
    }
    if (!senderName.trim()) {
      toast.error("Sender name is required.");
      return;
    }

    setLoading(true);
    try {
      const result = await createCupcake({
        gender,
        recipientName: recipientName.trim(),
        senderName: senderName.trim(),
        customMessage: customMessage.trim() || undefined,
        recipientEmail: recipientEmail.trim() || undefined,
        scheduledRevealAt: scheduledRevealAt
          ? new Date(scheduledRevealAt).toISOString()
          : undefined,
        designId: "classic-v1",
      });

      if (result.demoMode) {
        // In demo mode, go straight to success
        router.push(`/success/${result.shortCode}`);
      } else {
        // Redirect to Stripe checkout
        window.location.href = result.checkoutUrl;
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create reveal."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthGuard>
      <PageTransition>
        <div className="min-h-[80vh] py-10">
          <div className="section-container max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-10"
            >
              <h1 className="text-3xl sm:text-4xl font-bold font-heading mb-2">
                Create Your <span className="text-gradient-brand">Reveal</span>
              </h1>
              <p className="text-gray-500">
                Personalize your virtual cupcake gender reveal.
              </p>
            </motion.div>

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Gender Selection */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <label className="label-brand text-base mb-3 block">
                  What&apos;s the Gender?
                </label>
                <GenderSelector value={gender} onChange={setGender} />
              </motion.div>

              {/* Personalization */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-card p-6 space-y-4"
              >
                <h2 className="font-heading font-bold text-lg mb-1">
                  Personalize
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label-brand">Recipient Name *</label>
                    <input
                      type="text"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      className="input-brand"
                      placeholder="e.g. Grandma"
                      maxLength={50}
                      required
                    />
                  </div>
                  <div>
                    <label className="label-brand">Your Name *</label>
                    <input
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      className="input-brand"
                      placeholder="e.g. Sarah & John"
                      maxLength={50}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="label-brand">
                    Custom Message{" "}
                    <span className="text-gray-400 font-normal">(optional)</span>
                  </label>
                  <textarea
                    value={customMessage}
                    onChange={(e) => setCustomMessage(e.target.value)}
                    className="input-brand resize-none"
                    placeholder="Add a personal note..."
                    rows={3}
                    maxLength={300}
                  />
                  <p className="text-xs text-gray-400 mt-1 text-right">
                    {customMessage.length}/300
                  </p>
                </div>
                <div>
                  <label className="label-brand">
                    Recipient Email{" "}
                    <span className="text-gray-400 font-normal">(optional)</span>
                  </label>
                  <input
                    type="email"
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    className="input-brand"
                    placeholder="recipient@email.com"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    We&apos;ll send them an email with the reveal link. You can
                    also share the link manually.
                  </p>
                </div>
              </motion.div>

              {/* Scheduled Reveal */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="glass-card p-6"
              >
                <h2 className="font-heading font-bold text-lg mb-3">
                  Schedule
                </h2>
                <DateTimePicker
                  value={scheduledRevealAt}
                  onChange={setScheduledRevealAt}
                />
              </motion.div>

              {/* Submit */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-center"
              >
                <button
                  type="submit"
                  disabled={loading || !gender}
                  className="btn-brand text-lg px-12 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      Processing...
                    </span>
                  ) : (
                    "Continue to Payment — $2.99"
                  )}
                </button>
                <p className="text-xs text-gray-400 mt-3">
                  Secure payment via Stripe. No hidden fees.
                </p>
              </motion.div>
            </form>
          </div>
        </div>
      </PageTransition>
    </AuthGuard>
  );
}
