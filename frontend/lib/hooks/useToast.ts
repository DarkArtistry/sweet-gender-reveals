"use client";

import { useContext, useMemo } from "react";
import { ToastContext } from "@/lib/context/ToastContext";

export function useToast() {
  const { addToast } = useContext(ToastContext);
  return useMemo(
    () => ({
      success: (msg: string) => addToast("success", msg),
      error: (msg: string) => addToast("error", msg),
      info: (msg: string) => addToast("info", msg),
    }),
    [addToast]
  );
}
