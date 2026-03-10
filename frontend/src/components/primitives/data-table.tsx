"use client";

import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";

export interface DataTableRow {
  id: string;
  name: string;
  image?: string;
  highlight?: boolean;
  values: Record<string, string | number>;
}

export interface DataTableProps {
  title?: string;
  columns: string[];
  rows: DataTableRow[];
  highlightBest?: boolean;
  sortable?: boolean;
  onRowAction?: (id: string) => void;
}

type SortState = { col: string; dir: "asc" | "desc" } | null;

function parseNumeric(v: string | number | undefined): number | null {
  if (v === undefined) return null;
  if (typeof v === "number") return v;
  const cleaned = v.replace(/[^0-9.\-]/g, "");
  const n = parseFloat(cleaned);
  return isNaN(n) ? null : n;
}

export function DataTable({
  title,
  columns,
  rows,
  highlightBest = true,
  sortable = true,
  onRowAction,
}: DataTableProps) {
  const t = useT();
  const resolvedTitle = title ?? t.primitives.dataComparison;
  const [sort, setSort] = useState<SortState>(null);

  const handleSortToggle = (col: string) => {
    if (!sortable) return;
    setSort((prev) => {
      if (!prev || prev.col !== col) return { col, dir: "asc" };
      if (prev.dir === "asc") return { col, dir: "desc" };
      return null;
    });
  };

  const sortedRows = useMemo(() => {
    if (!sort) return rows;
    return [...rows].sort((a, b) => {
      const aVal = parseNumeric(a.values[sort.col]);
      const bVal = parseNumeric(b.values[sort.col]);
      if (aVal === null && bVal === null) return 0;
      if (aVal === null) return 1;
      if (bVal === null) return -1;
      return sort.dir === "asc" ? aVal - bVal : bVal - aVal;
    });
  }, [rows, sort]);

  if (rows.length === 0) {
    return (
      <div className="bg-gray-50 rounded-[20px] p-8 text-center border border-gray-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <p className="text-neutral-400 font-light">{t.primitives.noData}</p>
      </div>
    );
  }

  const bestValues: Record<string, string | number | null> = {};
  if (highlightBest) {
    for (const col of columns) {
      const nums = rows.map((r) => parseNumeric(r.values[col])).filter((n): n is number => n !== null);
      if (nums.length === rows.length && nums.length > 0) {
        const lower = col.toLowerCase();
        bestValues[col] = (lower.includes("价") || lower.includes("price") || lower.includes("cost") || lower.includes("时"))
          ? Math.min(...nums)
          : Math.max(...nums);
      }
    }
  }

  return (
    <div className="rounded-[20px] bg-gray-50 border border-gray-100 overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
      {resolvedTitle && (
        <div className="px-4 py-3 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-neutral-900">{resolvedTitle}</h2>
            {sort && (
              <button
                onClick={() => setSort(null)}
                className="text-[11px] text-neutral-400 hover:text-neutral-600 transition-colors"
              >
                {t.primitives.clearSort}
              </button>
            )}
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left px-4 py-2.5 text-[12px] font-normal text-neutral-400 w-[1%] whitespace-nowrap" />
              {sortedRows.map((row) => (
                <th
                  key={row.id}
                  className={cn(
                    "text-center px-3 py-2.5 text-[13px] font-medium whitespace-nowrap",
                    row.highlight ? "text-orange-600" : "text-neutral-800",
                  )}
                >
                  {row.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {columns.map((col, colIdx) => {
              const isSorted = sort?.col === col;
              return (
                <tr
                  key={col}
                  className={cn(
                    "border-b border-gray-100/60 last:border-b-0",
                    colIdx % 2 === 0 ? "bg-white/50" : "bg-transparent",
                  )}
                >
                  <td className="px-4 py-3 whitespace-nowrap">
                    <button
                      className="flex items-center gap-1"
                      onClick={() => handleSortToggle(col)}
                      disabled={!sortable}
                    >
                      <span
                        className={cn(
                          "text-[12px] font-medium transition-colors",
                          isSorted ? "text-orange-500" : "text-neutral-400",
                        )}
                      >
                        {col}
                      </span>
                      {sortable && (
                        <svg
                          className={cn(
                            "w-3 h-3 transition-all",
                            isSorted ? "text-orange-400" : "text-neutral-300",
                            isSorted && sort.dir === "desc" && "rotate-180",
                          )}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
                        </svg>
                      )}
                    </button>
                  </td>
                  {sortedRows.map((row) => {
                    const val = row.values[col];
                    const numVal = parseNumeric(val);
                    const bestNum = parseNumeric(bestValues[col] ?? undefined);
                    const isBest = highlightBest && numVal !== null && bestNum !== null && numVal === bestNum;
                    const display = val !== undefined ? (typeof val === "number" ? val.toLocaleString() : val) : "-";
                    return (
                      <td key={row.id} className="px-3 py-3 text-center">
                        <span
                          className={cn(
                            "text-[13px]",
                            isBest ? "text-orange-600 font-semibold" : "text-neutral-700",
                          )}
                        >
                          {display}
                          {isBest && (
                            <span className="inline-block w-1 h-1 rounded-full bg-orange-400 ml-1 align-middle" />
                          )}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {onRowAction && (
        <div className="flex gap-2 p-3 border-t border-gray-100">
          {sortedRows.map((row) => (
            <button
              key={row.id}
              onClick={() => onRowAction(row.id)}
              className="flex-1 min-w-0 flex items-center justify-center gap-1 py-2 rounded-xl text-[11px] font-medium text-orange-600 bg-orange-50/60 hover:bg-orange-100/60 active:bg-orange-100 border border-orange-100 transition-colors"
            >
              <span className="truncate">{row.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
