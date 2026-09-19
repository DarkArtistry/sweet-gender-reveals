"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/hooks/useAuth";
import Logo from "./Logo";

export default function Navbar() {
  const { user, loading, signOut } = useAuth();
  const pathname = usePathname();

  // Hide navbar on reveal pages
  if (pathname?.startsWith("/r/")) return null;

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-40 backdrop-blur-xl bg-white/70 border-b border-white/40"
    >
      <div className="section-container flex items-center justify-between h-16">
        <Link href="/" className="flex items-center gap-2 group">
          <Logo size={72} animate={false} />
          <span className="font-heading text-lg font-bold text-gradient-brand hidden sm:inline">
            Sweet Gender Reveals
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {loading ? (
            <div className="w-20 h-8 bg-gray-200 rounded-full animate-pulse" />
          ) : user ? (
            <>
              <Link
                href="/dashboard"
                className="text-sm font-medium text-gray-600 hover:text-pink transition-colors px-3 py-1.5"
              >
                Dashboard
              </Link>
              <Link href="/create" className="btn-brand !px-5 !py-2 !text-sm">
                Create
              </Link>
              <button
                onClick={signOut}
                className="text-sm text-gray-500 hover:text-gray-700 transition-colors px-2"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-gray-600 hover:text-pink transition-colors px-3 py-1.5"
              >
                Sign In
              </Link>
              <Link href="/create" className="btn-brand !px-5 !py-2 !text-sm">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </motion.nav>
  );
}
