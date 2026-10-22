import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

type ListItemProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  /** Right side content. Defaults to a chevron when href or onClick is set. */
  trailing?: ReactNode;
  href?: string;
  onClick?: () => void;
  active?: boolean;
};

export function ListItem({
  title,
  subtitle,
  icon,
  trailing,
  href,
  onClick,
  active = false,
}: ListItemProps) {
  const interactive = Boolean(href || onClick);
  const className = `flex w-full items-center gap-3 rounded-2xl border p-2 pr-4 text-left transition-colors ${
    active
      ? "border-transparent bg-base-200"
      : "border-base-300 bg-base-100 hover:bg-base-200"
  }`;

  const content = (
    <>
      {icon && (
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-base-200 text-base-content/70">
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{title}</span>
        {subtitle && (
          <span className="block truncate text-xs text-base-content/50">{subtitle}</span>
        )}
      </span>
      {trailing ??
        (interactive && <ChevronRight className="size-4 text-base-content/50" aria-hidden />)}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={className} aria-current={active ? "page" : undefined}>
        {content}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" className={className} onClick={onClick}>
        {content}
      </button>
    );
  }

  return <div className={className}>{content}</div>;
}
