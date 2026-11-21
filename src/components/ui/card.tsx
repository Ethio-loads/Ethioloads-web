import type { ReactNode } from "react";

/** white: default card · muted: soft sage panel · neutral: dark sage panel (charts) */
export type CardVariant = "white" | "muted" | "neutral";

type CardProps = {
  title?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  variant?: CardVariant;
  className?: string;
  children: ReactNode;
};

const variantClass: Record<CardVariant, string> = {
  white: "bg-base-100 text-base-content",
  muted: "bg-base-300 text-base-content",
  neutral: "bg-neutral text-neutral-content",
};

export function Card({
  title,
  subtitle,
  actions,
  variant = "white",
  className = "",
  children,
}: CardProps) {
  return (
    <section className={`min-w-0 rounded-box p-4 sm:p-5 ${variantClass[variant]} ${className}`}>
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <h2 className="text-base font-semibold tracking-tight sm:text-lg">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs opacity-60 sm:text-sm">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
