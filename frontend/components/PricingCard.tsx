"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const features = [
  "Custom gender reveal cupcake",
  "Scratch or shake to reveal",
  "Personalized shareable link & QR code",
  "Schedule your reveal time",
  "Confetti celebration",
  "Link delivered to your email",
  "Valid for 30 days",
];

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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl w-full">
          {/* Single Baby */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="glass-card-lg p-8 text-center relative overflow-hidden"
          >
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-brand rounded-full opacity-10 blur-3xl" />
            <div className="relative">
              <p className="text-sm font-semibold text-purple uppercase tracking-wider mb-2">
                Single Baby
              </p>
              <div className="flex items-baseline justify-center gap-1 mb-5">
                <span className="text-4xl font-bold font-heading text-gradient-brand">
                  $9.99
                </span>
                <span className="text-gray-400 text-sm">/ reveal</span>
              </div>
              <ul className="text-left space-y-2.5 mb-6">
                {features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <span className="text-pink font-bold mt-0.5">{"\u2713"}</span>
                    <span className="text-gray-700 text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              <Link href="/create" className="btn-brand w-full">
                Create Your Reveal
              </Link>
            </div>
          </motion.div>

          {/* Twins */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="glass-card-lg p-8 text-center relative overflow-hidden border-2 border-purple/20"
          >
            <div className="absolute -top-20 -left-20 w-40 h-40 bg-gradient-blue rounded-full opacity-10 blur-3xl" />
            <div className="absolute top-3 right-3 bg-purple text-white text-xs font-bold px-2.5 py-1 rounded-full">
              TWINS
            </div>
            <div className="relative">
              <p className="text-sm font-semibold text-purple uppercase tracking-wider mb-2">
                Twins
              </p>
              <div className="flex items-baseline justify-center gap-1 mb-5">
                <span className="text-4xl font-bold font-heading text-gradient-brand">
                  $12.99
                </span>
                <span className="text-gray-400 text-sm">/ reveal</span>
              </div>
              <ul className="text-left space-y-2.5 mb-4">
                {features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <span className="text-pink font-bold mt-0.5">{"\u2713"}</span>
                    <span className="text-gray-700 text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-gray-500 mb-4">
                Twin Girls, Twin Boys, or One of Each
              </p>
              <Link href="/create" className="btn-brand w-full">
                Create Twins Reveal
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
