import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

type EmptyStateProps = {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  /** e.g. a "Create load" button */
  action?: ReactNode;
};


export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-base-200">
        {icon ?? <Inbox className="size-6 text-base-content/40" aria-hidden />}
      </div>
      <div className="max-w-md">
        <p className="font-medium">{title}</p>
        {description && <p className="mt-1 text-sm text-base-content/60">{description}</p>}
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}