"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Spinner } from "@/components/ui/spinner";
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
  onRowClick?: (row: T) => void;
};

export function DataTable<T>({
  columns,
  rows,
  getRowId,
  loading = false,
  emptyMessage = "No records found",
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

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );
  }

  if (rows.length === 0) {
    return <EmptyState title={emptyMessage} />;
  }

  return (
    <div className="overflow-x-auto">
      <table
        className={`table [&_th]:font-medium [&_th]:text-base-content/50 ${
          tableDensity === "compact" ? "table-sm" : ""
        }`}
      >
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className={column.className}
                aria-sort={
                  sort?.key === column.key
                    ? sort.direction === "asc"
                      ? "ascending"
                      : "descending"
                    : undefined
                }
              >
                {column.sortValue ? (
                  <button type="button" onClick={() => toggleSort(column.key)}>
                    {column.header}
                    {sort?.key === column.key && (sort.direction === "asc" ? " ▲" : " ▼")}
                  </button>
                ) : (
                  column.header
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedRows.map((row) => (
            <tr
              key={getRowId(row)}
              className={onRowClick ? "cursor-pointer hover:bg-base-200" : undefined}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
            >
              {columns.map((column) => (
                <td key={column.key} className={column.className}>
                  {column.cell
                    ? column.cell(row)
                    : String((row as Record<string, unknown>)[column.key] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
