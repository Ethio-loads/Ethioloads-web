"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import type { AlertType } from "./alert";

type Toast = {
  id: number;
  type: AlertType;
  message: string;
};

type ToastContextValue = {
  toast: (message: string, type?: AlertType) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_DURATION_MS = 4000;

const typeClass: Record<AlertType, string> = {
  info: "alert-info",
  success: "alert-success",
  warning: "alert-warning",
  error: "alert-error",
};

let nextId = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((message: string, type: AlertType = "info") => {
    const id = nextId++;
    setToasts((current) => [...current, { id, type, message }]);
    setTimeout(() => {
      setToasts((current) => current.filter((t) => t.id !== id));
    }, TOAST_DURATION_MS);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="toast toast-end z-50" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} role="status" className={`alert ${typeClass[t.type]}`}>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/** Usage: const { toast } = useToast(); toast("Load saved", "success"); */
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside <ToastProvider>");
  return context;
}
