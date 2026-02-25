"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import Logo from "@/components/Logo";
import HowItWorks from "@/components/HowItWorks";
import PricingCard from "@/components/PricingCard";
import PageTransition from "@/components/PageTransition";

export default function HomePage() {
  return (
    <PageTransition>
      {/* Hero */}
      <section className="relative overflow-hidden py-20 sm:py-28">
        {/* Background decorations */}
        <div className="absolute top-10 left-10 w-72 h-72 bg-pink-light/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-72 h-72 bg-blue-light/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple/5 rounded-full blur-3xl pointer-events-none" />

        <div className="section-container relative text-center">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", duration: 0.8 }}
            className="mb-8"
          >
            <Logo size={120} />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6"
          >
            The Sweetest Way to
            <br />
            <span className="text-shimmer">Reveal Your Baby&apos;s Gender</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto mb-10"
          >
            Create a virtual cupcake gender reveal that your loved ones can
            scratch or shake to discover the big surprise!
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/create" className="btn-brand text-lg">
              Create a Reveal — $2.99
            </Link>
            <a
              href="#how-it-works"
              className="btn-brand-outline"
            >
              See How It Works
            </a>
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <div id="how-it-works">
        <HowItWorks />
      </div>

      {/* Pricing */}
      <PricingCard />

      {/* Footer */}
      <footer className="py-10 border-t border-gray-200/60">
        <div className="section-container text-center">
          <Logo size={32} animate={false} className="mx-auto mb-3" />
          <p className="text-sm text-gray-400">
            &copy; {new Date().getFullYear()} Sweet Gender Reveals. Made with
            love.
          </p>
        </div>
      </footer>
    </PageTransition>
  );
}
