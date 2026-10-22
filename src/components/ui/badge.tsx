import type { ReactNode } from "react";

export type BadgeColor =
  | "neutral"
  | "primary"
  | "secondary"
  | "info"
  | "success"
  | "warning"
  | "error";

type BadgeProps = {
  color?: BadgeColor;
  className?: string;
  children: ReactNode;
};

const colorClass: Record<BadgeColor, string> = {
  neutral: "badge-neutral",
  primary: "badge-primary",
  secondary: "badge-secondary",
  info: "badge-info",
  success: "badge-success",
  warning: "badge-warning",
  error: "badge-error",
};

export function Badge({ color = "neutral", className = "", children }: BadgeProps) {
  return <span className={`badge ${colorClass[color]} ${className}`}>{children}</span>;
}
