import type { Metadata } from "next";
import { Playfair_Display, DM_Sans } from "next/font/google";
import { AuthProvider } from "@/lib/context/AuthContext";
import { ToastProvider } from "@/lib/context/ToastContext";
import Navbar from "@/components/Navbar";
import StarsBackground from "@/components/StarsBackground";
import Toast from "@/components/Toast";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Sweet Gender Reveals - Virtual Cupcake Gender Reveals",
  description:
    "Create a magical virtual cupcake gender reveal! Share the surprise with a scratch-to-reveal or shake-to-reveal experience.",
  keywords: ["gender reveal", "virtual", "cupcake", "baby", "surprise"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${dmSans.variable}`}>
      <body className="min-h-screen flex flex-col">
        <StarsBackground />
        <AuthProvider>
          <ToastProvider>
            <Navbar />
            <main className="flex-1 relative z-[1]">{children}</main>
            <Toast />
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
