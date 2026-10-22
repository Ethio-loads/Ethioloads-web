import type { ReactNode } from "react";

type EmptyStateProps = {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  /** e.g. a "Create load" button */
  action?: ReactNode;
};

export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 py-12 text-center">
      {icon && <div className="text-base-content/50">{icon}</div>}
      <p className="font-medium">{title}</p>
      {description && <p className="text-sm text-base-content/70">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
