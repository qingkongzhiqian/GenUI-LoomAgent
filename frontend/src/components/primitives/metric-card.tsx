"use client";

import { cn } from "@/lib/utils";

export interface MetricItem {
  id: string;
  label: string;
  sublabel?: string;
  value: string;
  unit?: string;
  change?: string;
  changeColor?: "red" | "green" | "gray";
  sparkline?: number[];
  actionText?: string;
}

export interface MetricCardProps {
  title?: string;
  items: MetricItem[];
  layout?: "list" | "grid";
  onItemAction?: (id: string) => void;
}

function Sparkline({ data }: { data: number[] }) {
  if (data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const w = 72;
  const h = 28;
  const pad = 4;
  const points = data
    .map(
      (v, i) =>
        `${pad + (i / (data.length - 1)) * (w - pad * 2)},${pad + (h - pad * 2) - ((v - min) / range) * (h - pad * 2)}`,
    )
    .join(" ");
  const fillPoints = `${pad},${h} ${points} ${w - pad},${h}`;

  return (
    <svg width={w} height={h} className="flex-shrink-0" style={{ overflow: "hidden" }}>
      <polygon points={fillPoints} fill="url(#sparkFill)" />
      <polyline
        points={points}
        fill="none"
        stroke="#f97316"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f97316" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#f97316" stopOpacity="0.02" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function ChangeArrow({ direction }: { direction: "up" | "down" | "neutral" }) {
  if (direction === "down") {
    return (
      <svg width="10" height="10" viewBox="0 0 10 10" fill="none" className="flex-shrink-0">
        <path d="M2 2L8 8M8 8H5M8 8V5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" className="flex-shrink-0">
      <path d="M2 8L8 2M8 2H5M8 2V5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function parseChangeDirection(change?: string): "up" | "down" | "neutral" {
  if (!change) return "neutral";
  if (change.startsWith("-") || change.startsWith("−")) return "down";
  return "up";
}

function MetricItemCell({
  item,
  onAction,
}: {
  item: MetricItem;
  onAction?: (id: string) => void;
}) {
  const direction = parseChangeDirection(item.change);

  return (
    <div
      className="bg-white rounded-2xl p-4 flex flex-col justify-between gap-3 min-h-[100px] border border-gray-100/60"
      onClick={item.actionText ? () => onAction?.(item.id) : undefined}
    >
      <div className="text-[14px] font-medium text-neutral-800">{item.label}</div>

      <div className="flex items-end justify-between gap-2">
        <div className="flex items-baseline gap-1">
          <span className="text-[28px] font-bold text-neutral-900 leading-none tabular-nums tracking-tight">
            {item.value}
          </span>
          {item.unit && (
            <span className="text-[14px] text-neutral-400 font-normal ml-0.5">
              {item.unit}
            </span>
          )}
          {item.change && (
            <span
              className={cn(
                "ml-2 inline-flex items-center gap-0.5 text-[12px] font-medium px-2 py-0.5 rounded-full",
                direction === "down"
                  ? "bg-neutral-100 text-neutral-500"
                  : "bg-orange-50 text-orange-500",
              )}
            >
              <ChangeArrow direction={direction} />
              {item.change}
            </span>
          )}
        </div>

        {false && item.sparkline && item.sparkline!.length > 1 && (
          <Sparkline data={item.sparkline!} />
        )}
      </div>
    </div>
  );
}

export function MetricCard({
  title,
  items,
  layout = "list",
  onItemAction,
}: MetricCardProps) {
  if (items.length === 0) return null;

  return (
    <div className="rounded-[20px] bg-gray-50 border border-gray-100 p-3 overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
      {title && (
        <div className="px-1.5 pb-2.5">
          <h2 className="text-[15px] font-semibold text-neutral-900">{title}</h2>
        </div>
      )}

      <div
        className={cn(
          layout === "grid" ? "grid grid-cols-2 gap-2.5" : "space-y-2.5",
        )}
      >
        {items.map((item) => (
          <MetricItemCell key={item.id} item={item} onAction={onItemAction} />
        ))}
      </div>
    </div>
  );
}
