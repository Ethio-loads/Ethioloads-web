import type { ReactNode } from "react";

export type AlertType = "info" | "success" | "warning" | "error";

type AlertProps = {
  type?: AlertType;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
};

const typeClass: Record<AlertType, string> = {
  info: "alert-info",
  success: "alert-success",
  warning: "alert-warning",
  error: "alert-error",
};

export function Alert({ type = "info", title, children, className = "" }: AlertProps) {
  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={`alert alert-soft ${typeClass[type]} ${className}`}
    >
      <div>
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className="text-sm">{children}</div>}
      </div>
    </div>
  );
}
