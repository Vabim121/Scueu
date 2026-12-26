"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { uid } from "@/lib/utils";

type ToastKind = "success" | "error" | "info";
type Toast = { id: string; message: string; detail?: string; kind: ToastKind };
type ToastInput = { message: string; detail?: string; kind?: ToastKind; duration?: number };

const ToastContext = createContext<(toast: ToastInput) => void>(() => undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const dismiss = useCallback((id: string) => setToasts((items) => items.filter((item) => item.id !== id)), []);
  const push = useCallback((input: ToastInput) => {
    const id = uid("toast");
    setToasts((items) => [...items.slice(-2), { id, message: input.message, detail: input.detail, kind: input.kind ?? "info" }]);
    window.setTimeout(() => dismiss(id), input.duration ?? 5200);
  }, [dismiss]);
  const value = useMemo(() => push, [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[100] flex flex-col items-end gap-2 sm:left-auto sm:w-[390px]" aria-live="polite" aria-atomic="false">
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const Icon = toast.kind === "success" ? CheckCircle2 : toast.kind === "error" ? AlertCircle : Info;
            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 24, scale: 0.97 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-auto flex w-full items-start gap-3 rounded-2xl border border-line bg-panel/95 p-4 text-foreground shadow-2xl backdrop-blur-xl"
              >
                <Icon className={toast.kind === "error" ? "mt-0.5 size-5 shrink-0 text-red-400" : toast.kind === "success" ? "mt-0.5 size-5 shrink-0 text-lime" : "mt-0.5 size-5 shrink-0 text-sky"} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{toast.message}</p>
                  {toast.detail && <p className="mt-1 text-xs leading-5 text-muted">{toast.detail}</p>}
                </div>
                <button onClick={() => dismiss(toast.id)} className="rounded-full p-1 text-muted transition hover:bg-surface hover:text-foreground focus-visible:outline-none" aria-label="Закрыть уведомление">
                  <X className="size-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
