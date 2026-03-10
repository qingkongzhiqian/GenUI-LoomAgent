"use client";

import { cn } from "@/lib/utils";
import { useT } from "@/i18n";

export interface DetailSection {
  label: string;
  value: string;
  type?: "text" | "link" | "status" | "badge" | "rating";
}

export interface DetailPanelProps {
  title: string;
  subtitle?: string;
  image?: string;
  status?: { text: string; color: "green" | "orange" | "red" | "blue" | "gray" };
  sections: DetailSection[];
  rating?: { score: number; count?: number; label?: string };
  actions?: { id: string; label: string; variant?: string }[];
  onAction?: (id: string) => void;
}

const STATUS_COLORS: Record<string, string> = {
  green: "bg-emerald-50 text-emerald-600",
  orange: "bg-orange-50 text-orange-600",
  red: "bg-red-50 text-red-600",
  blue: "bg-blue-50 text-blue-600",
  gray: "bg-gray-100 text-gray-500",
};

function StarRating({ score }: { score: number }) {
  const full = Math.floor(score);
  const hasHalf = score - full >= 0.3;
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          className={cn("w-3.5 h-3.5", i < full ? "text-orange-400" : hasHalf && i === full ? "text-orange-300" : "text-gray-200")}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

function formatValue(raw: string): string {
  if (!raw) return "";
  let v = raw;
  if (/^\[?'.*'\]?$/.test(v) || /^\{.*\}$/.test(v)) {
    try {
      const parsed = JSON.parse(v.replace(/'/g, '"'));
      if (Array.isArray(parsed)) return parsed.join("、");
      if (typeof parsed === "object") return Object.values(parsed).join("、");
    } catch {
      v = v.replace(/^\[?'|'\]?$/g, "");
    }
  }
  return v;
}

function SectionValue({ section }: { section: DetailSection }) {
  const displayValue = formatValue(section.value);
  const isLong = displayValue.length > 60;

  switch (section.type) {
    case "link":
      return (
        <a href={section.value} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-600 underline underline-offset-2 text-[13px] break-all">
          {displayValue}
        </a>
      );
    case "status":
      return <span className="text-[13px] text-emerald-600 font-medium">{displayValue}</span>;
    case "badge":
      return <span className="text-[13px] text-orange-600 font-semibold">{displayValue}</span>;
    default:
      return (
        <span className={cn(
          "text-[13px] text-neutral-700",
          isLong && "leading-relaxed"
        )}>
          {displayValue}
        </span>
      );
  }
}

export function DetailPanel({
  title,
  subtitle,
  image,
  status,
  sections,
  rating,
  actions,
  onAction,
}: DetailPanelProps) {
  const t = useT();
  return (
    <div className="bg-gray-50 rounded-[20px] border border-gray-100 overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            {image && (
              <img src={image} alt={title} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
            )}
            <div className="min-w-0">
              <h2 className="text-sm font-medium text-neutral-900 line-clamp-2">{title}</h2>
              {subtitle && <p className="text-[11px] text-neutral-500 mt-0.5">{subtitle}</p>}
            </div>
          </div>
          {status && (
            <span className={cn("text-[10px] px-2 py-1 rounded-full font-medium flex-shrink-0", STATUS_COLORS[status.color] || STATUS_COLORS.gray)}>
              {status.text}
            </span>
          )}
        </div>

        {/* Rating */}
        {rating && (
          <div className="flex items-center gap-2 mt-2">
            <StarRating score={rating.score} />
            <span className="text-sm font-semibold text-neutral-900">{rating.score.toFixed(1)}</span>
            {rating.count !== undefined && (
              <span className="text-[11px] text-neutral-400">{rating.count.toLocaleString()} {t.primitives.reviews}</span>
            )}
            {rating.label && (
              <span className="text-[10px] px-1.5 py-0.5 bg-orange-50 text-orange-600 rounded-full">{rating.label}</span>
            )}
          </div>
        )}
      </div>

      {/* Sections */}
      <div className="divide-y divide-gray-100">
        {sections.map((section, i) => {
          const isLong = formatValue(section.value).length > 25;
          return (
            <div
              key={i}
              className={cn(
                "px-4 py-2.5 gap-2",
                isLong
                  ? "flex flex-col"
                  : "flex items-start justify-between gap-4"
              )}
            >
              <span className="text-[12px] text-neutral-500 flex-shrink-0">{section.label}</span>
              <div className={cn(!isLong && "flex-1 text-right")}>
                <SectionValue section={section} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Actions */}
      {actions && actions.length > 0 && (
        <div className="px-4 py-3 border-t border-gray-100 flex gap-2">
          {actions.map((action) => (
            <button
              key={action.id}
              onClick={() => onAction?.(action.id)}
              className={cn(
                "flex-1 py-2 text-[12px] font-medium rounded-full active:scale-95 transition-all duration-200",
                action.variant === "primary"
                  ? "bg-neutral-900 hover:bg-neutral-800 text-white"
                  : "bg-gray-100 hover:bg-gray-200 text-neutral-700"
              )}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
