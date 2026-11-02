"use client";

import { useMemo, useState, type ReactNode } from "react";
import { usePreferences } from "@/features/preferences/preferences";
import { EmptyState } from "./empty-state";

export type Column<T> = {
  key: string;
  header: ReactNode;
  /** Custom cell content. Defaults to row[key]. */
  cell?: (row: T) => ReactNode;
  /** Value used for sorting. Enables sorting on this column when set. */
  sortValue?: (row: T) => string | number | Date | null | undefined;
  className?: string;
};

type SortState = { key: string; direction: "asc" | "desc" } | null;

type DataTableProps<T> = {
  columns: Column<T>[];
  rows: T[];
  getRowId: (row: T) => string | number;
  loading?: boolean;
  emptyMessage?: string;
  /** Optional CTA rendered inside the empty state */
  emptyAction?: ReactNode;
  onRowClick?: (row: T) => void;
};

export function DataTable<T>({
  columns,
  rows,
  getRowId,
  loading = false,
  emptyMessage = "No records found",
  emptyAction,
  onRowClick,
}: DataTableProps<T>) {
  const [sort, setSort] = useState<SortState>(null);
  const { tableDensity } = usePreferences();

  const sortedRows = useMemo(() => {
    const column = sort && columns.find((c) => c.key === sort.key);
    if (!sort || !column?.sortValue) return rows;
    const getValue = column.sortValue;
    const factor = sort.direction === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const av = getValue(a);
      const bv = getValue(b);
      if (av == null) return 1;
      if (bv == null) return -1;
      return av < bv ? -factor : av > bv ? factor : 0;
    });
  }, [rows, columns, sort]);

  function toggleSort(key: string) {
    setSort((current) =>
      current?.key !== key
        ? { key, direction: "asc" }
        : current.direction === "asc"
          ? { key, direction: "desc" }
          : null,
    );
  }

  const cellPad = tableDensity === "compact" ? "py-2" : "py-3.5";

  // ── Empty state (no table chrome, just the card body) ─────────
  if (!loading && rows.length === 0) {
    return (
      <div className="rounded-box border border-base-300/60 bg-base-100">
        <EmptyState title={emptyMessage} action={emptyAction} />
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-box border border-base-300/60 bg-base-100">
      <table className="table">
        <thead className="sticky top-0 z-10 bg-base-100/95 backdrop-blur supports-[backdrop-filter]:bg-base-100/75">
          <tr className="border-b border-base-300/60">
            {columns.map((col) => {
              const sortable = Boolean(col.sortValue);
              const active = sort?.key === col.key;
              return (
                <th
                  key={col.key}
                  aria-sort={
                    !sortable
                      ? undefined
                      : active
                        ? sort?.direction === "asc"
                          ? "ascending"
                          : "descending"
                        : "none"
                  }
                  className={[
                    "text-xs font-medium uppercase tracking-wide text-base-content/50",
                    sortable && "cursor-pointer select-none hover:text-base-content/80",
                    active && "text-base-content/80",
                    col.className,
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={sortable ? () => toggleSort(col.key) : undefined}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.header}
                    {sortable && (
                      <span
                        aria-hidden
                        className={[
                          "text-[10px] transition-opacity",
                          active ? "opacity-100" : "opacity-0",
                        ].join(" ")}
                      >
                        {sort?.direction === "asc" ? "▲" : "▼"}
                      </span>
                    )}
                  </span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading
            ? Array.from({ length: 5 }).map((_, i) => (
                <tr key={`skeleton-${i}`} className="border-b border-base-300/40 last:border-0">
                  {columns.map((col) => (
                    <td key={col.key} className={cellPad}>
                      <div className="skeleton h-4 w-full rounded" />
                    </td>
                  ))}
                </tr>
              ))
            : sortedRows.map((row) => (
                <tr
                  key={getRowId(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={[
                    "border-b border-base-300/40 last:border-0 transition-colors",
                    onRowClick && "cursor-pointer hover:bg-base-200/40",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={[cellPad, col.className].filter(Boolean).join(" ")}
                    >
                      {col.cell
                        ? col.cell(row)
                        : ((row as Record<string, unknown>)[col.key] as React.ReactNode)}
                    </td>
                  ))}
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}