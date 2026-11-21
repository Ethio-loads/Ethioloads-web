"use client";

import { useMemo, useState, type ReactNode } from "react";
import { DataTable, type Column } from "@/components/data-display/data-table";
import { Pagination } from "@/components/data-display/pagination";
import { TableToolbar } from "@/components/data-display/table-toolbar";
import { Tabs } from "@/components/layout/tabs";
import { Card } from "@/components/ui/card";
import { usePreferences } from "@/features/preferences/preferences";

export type TableTab<T> = {
  value: string;
  label: string;
  match: (row: T) => boolean;
  /** Highlight the tab, e.g. for exceptions or pending approvals */
  tone?: "warning";
};

type FilterableTableProps<T> = {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  rows: T[];
  columns: Column<T>[];
  getRowId: (row: T) => string | number;
  /** Text fields the search box matches against */
  searchText: (row: T) => (string | null | undefined)[];
  searchPlaceholder?: string;
  tabs?: TableTab<T>[];
  /** Extra filter, e.g. from a lane <Select> passed in `filters` */
  filter?: (row: T) => boolean;
  filters?: ReactNode;
  onRowClick?: (row: T) => void;
  /** Plural noun for the footer, e.g. "loads" */
  noun: string;
  /** Show skeleton rows while data loads */
  loading?: boolean;
  /** Rendered inside the empty state (e.g. "Add the first one") */
  emptyAction?: ReactNode;
  /** Override the empty message shown when there are no rows at all */
  emptyMessage?: string;
  /** Show only the first N matching rows with no pagination (e.g. a dashboard preview) */
  limit?: number;
};

/** Card with search, status tabs, sortable table and pagination over in-memory rows. */
export function FilterableTable<T>({
  title,
  subtitle,
  actions,
  rows,
  columns,
  getRowId,
  searchText,
  searchPlaceholder = "Search…",
  tabs,
  filter,
  filters,
  onRowClick,
  noun,
  loading,
  emptyAction,
  emptyMessage,
  limit,
}: FilterableTableProps<T>) {
  const [tab, setTab] = useState(tabs?.[0]?.value ?? "");
  const [search, setSearch] = useState("");
  const [requestedPage, setPage] = useState(1);
  const { itemsPerPage } = usePreferences();
  // With a limit there is only ever one page.
  const pageSize = limit ?? itemsPerPage;

  const filtered = useMemo(() => {
    const match = tabs?.find((t) => t.value === tab)?.match ?? (() => true);
    const term = search.trim().toLowerCase();
    return rows.filter(
      (row) =>
        match(row) &&
        (!filter || filter(row)) &&
        (!term ||
          searchText(row).some((value) => value && value.toLowerCase().includes(term))),
    );
  }, [rows, tabs, tab, search, filter, searchText]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(requestedPage, pageCount);
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <Card title={title} subtitle={subtitle} actions={actions}>
      <div className="flex flex-col gap-4">
        <TableToolbar
          search={search}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          searchPlaceholder={searchPlaceholder}
          filters={filters}
        />
        {tabs && (
          <div className="overflow-x-auto">
            <Tabs
              tabs={tabs.map((t) => ({
                value: t.value,
                label: (
                  <span className={`whitespace-nowrap ${t.tone === "warning" ? "text-warning" : ""}`}>
                    {t.label}
                    {t.value !== "all" && (
                      <span className="ml-1 text-xs text-base-content/50">
                        {rows.filter(t.match).length}
                      </span>
                    )}
                  </span>
                ),
              }))}
              value={tab}
              onChange={(value) => {
                setTab(value);
                setPage(1);
              }}
            />
          </div>
        )}
        <DataTable
          columns={columns}
          rows={pageRows}
          getRowId={getRowId}
          loading={loading}
          emptyMessage={emptyMessage ?? `No ${noun} match`}
          emptyAction={emptyAction}
          onRowClick={onRowClick}
        />
        {!loading && filtered.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-base-content/60">
            {limit ? (
              <span>
                Latest {pageRows.length} of {filtered.length} {noun}
              </span>
            ) : (
              <>
                <span>
                  Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} of{" "}
                  {filtered.length} {noun}
                </span>
                <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />
              </>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}