"use client";

import { motion } from "framer-motion";
import Image from "next/image";

interface LogoProps {
  size?: number;
  animate?: boolean;
  className?: string;
}

export default function Logo({
  size = 80,
  animate = true,
  className = "",
}: LogoProps) {
  const Wrapper = animate ? motion.div : "div";
  const wrapperProps = animate
    ? {
        animate: { y: [0, -8, 0] },
        transition: { duration: 4, repeat: Infinity, ease: "easeInOut" },
      }
    : {};

  return (
    <Wrapper className={`inline-block ${className}`} {...wrapperProps}>
      <Image
        src="/assets/Sweet-Gender-Reveals-Logo.png"
        alt="Sweet Gender Reveals"
        width={size}
        height={size}
        priority
      />
    </Wrapper>
  );
}
