"use client";

import { useToast } from "@/lib/hooks/useToast";

interface ShareButtonsProps {
  url: string;
  message?: string;
}

export default function ShareButtons({ url, message = "You have a special gender reveal surprise!" }: ShareButtonsProps) {
  const toast = useToast();
  const encoded = encodeURIComponent(url);
  const encodedMsg = encodeURIComponent(message + " " + url);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard!");
    } catch {
      toast.error("Failed to copy link.");
    }
  };

  const buttons = [
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodedMsg}`,
      bg: "bg-green-500 hover:bg-green-600",
    },
    {
      label: "SMS",
      href: `sms:?body=${encodedMsg}`,
      bg: "bg-blue hover:bg-blue-dark",
    },
    {
      label: "Telegram",
      href: `https://t.me/share/url?url=${encoded}&text=${encodeURIComponent(message)}`,
      bg: "bg-sky-500 hover:bg-sky-600",
    },
    {
      label: "Email",
      href: `mailto:?subject=${encodeURIComponent("A Special Surprise for You!")}&body=${encodedMsg}`,
      bg: "bg-purple hover:bg-purple/80",
    },
  ];

  return (
    <div className="space-y-3">
      <button
        onClick={copyLink}
        className="w-full py-3 px-4 rounded-xl border-2 border-dashed border-pink-light bg-pink-light/10 text-pink font-semibold hover:bg-pink-light/20 transition-colors"
      >
        Copy Link
      </button>
      <div className="grid grid-cols-2 gap-2">
        {buttons.map((btn) => (
          <a
            key={btn.label}
            href={btn.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`${btn.bg} text-white text-sm font-medium py-2.5 px-4 rounded-xl text-center transition-colors`}
          >
            {btn.label}
          </a>
        ))}
      </div>
    </div>
  );
}
