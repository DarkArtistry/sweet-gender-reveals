"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function PricingCard() {
  return (
    <section className="py-20">
      <div className="section-container flex flex-col items-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-3xl sm:text-4xl font-bold text-center mb-4"
        >
          Simple <span className="text-gradient-brand">Pricing</span>
        </motion.h2>
        <p className="text-gray-500 text-center mb-12 max-w-md">
          One sweet price for an unforgettable reveal experience.
        </p>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="glass-card-lg p-10 max-w-sm w-full text-center relative overflow-hidden"
        >
          {/* Decorative gradient blob */}
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-brand rounded-full opacity-10 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-gradient-blue rounded-full opacity-10 blur-3xl" />

          <div className="relative">
            <p className="text-sm font-semibold text-purple uppercase tracking-wider mb-2">
              Virtual Cupcake Reveal
            </p>
            <div className="flex items-baseline justify-center gap-1 mb-6">
              <span className="text-5xl font-bold font-heading text-gradient-brand">
                $2.99
              </span>
              <span className="text-gray-400 text-sm">/ reveal</span>
            </div>

            <ul className="text-left space-y-3 mb-8">
              {[
                "Custom gender reveal cupcake",
                "Scratch or shake to reveal",
                "Shareable link & QR code",
                "Schedule your reveal time",
                "Confetti celebration",
                "Email notification to recipient",
              ].map((feature) => (
                <li key={feature} className="flex items-start gap-2.5">
                  <span className="text-pink font-bold mt-0.5">\u2713</span>
                  <span className="text-gray-700 text-sm">{feature}</span>
                </li>
              ))}
            </ul>

            <Link href="/create" className="btn-brand w-full">
              Create Your Reveal
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
