"use client";

import { useContext } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ToastContext } from "@/lib/context/ToastContext";

const typeStyles = {
  success: "bg-green-500",
  error: "bg-red-500",
  info: "bg-purple",
};

const typeIcons = {
  success: "\u2713",
  error: "\u2717",
  info: "\u2139",
};

export default function Toast() {
  const { toasts, removeToast } = useContext(ToastContext);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 100, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.9 }}
            className={`${typeStyles[toast.type]} text-white px-5 py-3 rounded-xl shadow-lg flex items-center gap-3 cursor-pointer min-w-[280px]`}
            onClick={() => removeToast(toast.id)}
          >
            <span className="text-lg font-bold">{typeIcons[toast.type]}</span>
            <span className="text-sm font-medium">{toast.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
