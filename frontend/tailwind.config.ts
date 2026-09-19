import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pink: {
          DEFAULT: "#d63384",
          light: "#ffb6d9",
          dark: "#a31562",
        },
        blue: {
          DEFAULT: "#0d6efd",
          light: "#9ec5fe",
          dark: "#0a58ca",
        },
        purple: {
          DEFAULT: "#6f42c1",
        },
        gold: {
          DEFAULT: "#ffd700",
        },
        bg: {
          light: "#fff5f8",
          lavender: "#f8f0ff",
        },
        rose: {
          cream: "#fff0f3",
          gold: "#e8b4b8",
        },
      },
      fontFamily: {
        heading: ["var(--font-playfair)", "serif"],
        body: ["var(--font-dm-sans)", "sans-serif"],
      },
      backgroundImage: {
        "gradient-brand":
          "linear-gradient(135deg, #d63384, #6f42c1)",
        "gradient-blue":
          "linear-gradient(135deg, #0d6efd, #6f42c1)",
        "gradient-gold":
          "linear-gradient(135deg, #ffd700, #d63384)",
        "gradient-shine":
          "linear-gradient(135deg, rgba(255,255,255,0.15), rgba(255,255,255,0))",
        "gradient-warm":
          "linear-gradient(160deg, #fff5f8 0%, #f8f0ff 50%, #f0f4ff 100%)",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(214, 51, 132, 0.10), inset 0 1px 0 rgba(255,255,255,0.5)",
        "glass-lg": "0 16px 48px rgba(214, 51, 132, 0.15), inset 0 1px 0 rgba(255,255,255,0.6)",
        "glow-pink": "0 0 30px rgba(214, 51, 132, 0.3)",
        "glow-blue": "0 0 30px rgba(13, 110, 253, 0.3)",
        "glow-purple": "0 0 30px rgba(111, 66, 193, 0.3)",
        soft: "0 2px 15px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.03)",
        "inner-glow": "inset 0 0 20px rgba(214, 51, 132, 0.06)",
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        "float-slow": "float 8s ease-in-out infinite",
        "float-slower": "float 10s ease-in-out infinite",
        sparkle: "sparkle 2s ease-in-out infinite",
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.5s ease-out",
        "bounce-in": "bounceIn 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)",
        shimmer: "shimmer 2s linear infinite",
        "pulse-soft": "pulseSoft 3s ease-in-out infinite",
        "spin-slow": "spin 12s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        sparkle: {
          "0%, 100%": { opacity: "0.4", transform: "scale(0.8)" },
          "50%": { opacity: "1", transform: "scale(1.2)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        bounceIn: {
          "0%": { opacity: "0", transform: "scale(0.3)" },
          "50%": { transform: "scale(1.05)" },
          "70%": { transform: "scale(0.9)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.6" },
          "50%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
