import type { ReactNode } from "react";
import { Search } from "lucide-react";

type TableToolbarProps = {
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  /** Filter controls, e.g. status <Select>s */
  filters?: ReactNode;
  /** Right-side actions, e.g. a "New load" button */
  actions?: ReactNode;
};

export function TableToolbar({
  search,
  onSearchChange,
  searchPlaceholder = "Search…",
  filters,
  actions,
}: TableToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
        {onSearchChange && (
          <label className="input w-full rounded-full sm:max-w-xs">
            <Search className="size-4 shrink-0 opacity-50" aria-hidden />
            <input
              type="search"
              className="grow"
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </label>
        )}
        {filters}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}
