"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import Logo from "@/components/Logo";
import HowItWorks from "@/components/HowItWorks";
import PricingCard from "@/components/PricingCard";
import PageTransition from "@/components/PageTransition";

export default function HomePage() {
  return (
    <PageTransition>
      {/* Hero */}
      <section className="relative overflow-hidden py-24 sm:py-32 lg:py-36">
        {/* Layered background effects */}
        <div className="absolute inset-0 bg-gradient-warm pointer-events-none" />
        <div className="absolute top-10 left-10 w-72 h-72 bg-pink-light/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-72 h-72 bg-blue-light/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-purple/5 rounded-full blur-3xl pointer-events-none" />

        {/* Floating decorative cupcakes */}
        <motion.div
          animate={{ y: [0, -14, 0], rotate: [0, 3, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 right-[8%] w-16 h-16 sm:w-24 sm:h-24 opacity-20 pointer-events-none hidden sm:block"
        >
          <Image
            src="/assets/cupcake1-pink.png"
            alt=""
            fill
            className="object-contain"
          />
        </motion.div>
        <motion.div
          animate={{ y: [0, -10, 0], rotate: [0, -4, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-32 left-[6%] w-14 h-14 sm:w-20 sm:h-20 opacity-15 pointer-events-none hidden sm:block"
        >
          <Image
            src="/assets/cupcake1-blue.png"
            alt=""
            fill
            className="object-contain"
          />
        </motion.div>

        {/* Decorative sparkle dots */}
        <motion.div
          animate={{ opacity: [0.3, 0.8, 0.3], scale: [0.8, 1.1, 0.8] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[30%] left-[15%] w-2 h-2 rounded-full bg-gold pointer-events-none hidden lg:block"
        />
        <motion.div
          animate={{ opacity: [0.2, 0.7, 0.2], scale: [0.9, 1.2, 0.9] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
          className="absolute top-[25%] right-[20%] w-1.5 h-1.5 rounded-full bg-pink pointer-events-none hidden lg:block"
        />
        <motion.div
          animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.3, 1] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
          className="absolute bottom-[35%] right-[12%] w-1.5 h-1.5 rounded-full bg-purple pointer-events-none hidden lg:block"
        />

        <div className="section-container relative text-center">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", duration: 0.8 }}
            className="mb-8"
          >
            <div className="scale-[2] sm:scale-[3] origin-center">
              <Logo size={180} />
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6 tracking-tight"
          >
            The Sweetest Way to
            <br />
            <span className="text-shimmer">Reveal Your Baby&apos;s Gender</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.6 }}
            className="text-lg sm:text-xl text-gray-500 max-w-2xl mx-auto mb-12 leading-relaxed"
          >
            Create a virtual cupcake gender reveal that your loved ones can
            scratch or shake to discover the big surprise! Twins options available.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/create" className="btn-brand text-lg">
              Create a Reveal — $9.99
            </Link>
            <a
              href="#how-it-works"
              className="text-sm font-medium text-pink hover:text-pink-dark transition-colors underline underline-offset-4"
            >
              See How It Works
            </a>
          </motion.div>

          {/* Trust line */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.6 }}
            className="mt-10 text-xs text-gray-400 tracking-wide"
          >
            Secure payments via Stripe &middot; Instant delivery &middot; Works on any device
          </motion.p>
        </div>
      </section>

      {/* How it works */}
      <div id="how-it-works">
        <HowItWorks />
      </div>

      {/* Pricing */}
      <PricingCard />

      {/* Footer */}
      <footer className="py-10 border-t border-gray-200/40">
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
