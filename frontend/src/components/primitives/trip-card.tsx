"use client";

import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";

export interface TripOption {
  id: string;
  type: "drive" | "transit" | "walk" | "train" | "flight";
  from: { name: string; time?: string };
  to: { name: string; time?: string };
  duration?: string;
  distance?: string;
  price?: string;
  carrier?: string;
  tags?: string[];
  status?: string;
  statusColor?: string;
}

export interface TripCardProps {
  id: string;
  type: "drive" | "transit" | "walk" | "train" | "flight";
  from: { name: string; time?: string };
  to: { name: string; time?: string };
  duration?: string;
  distance?: string;
  price?: string;
  carrier?: string;
  tags?: string[];
  status?: string;
  statusColor?: string;
  actionText?: string;
  options?: TripOption[];
  sortable?: boolean;
  onAction?: (id: string) => void;
}

type SortKey = "default" | "price" | "duration" | "departure";

const TYPE_ICONS: Record<string, string> = {
  drive: "🚗",
  transit: "🚇",
  walk: "🚶",
  train: "🚄",
  flight: "✈️",
};

const STATUS_CLASSES: Record<string, string> = {
  green: "text-emerald-600 bg-emerald-50",
  red: "text-red-600 bg-red-50",
  orange: "text-orange-600 bg-orange-50",
  blue: "text-blue-600 bg-blue-50",
  gray: "text-gray-500 bg-gray-100",
};

function parsePrice(price?: string): number {
  if (!price) return Infinity;
  const match = price.replace(/[^\d.]/g, "");
  return parseFloat(match) || Infinity;
}

function parseDuration(duration?: string): number {
  if (!duration) return Infinity;
  const hourMatch = duration.match(/(\d+)\s*[hH小时]/);
  const minMatch = duration.match(/(\d+)\s*[mM分]/);
  return (hourMatch ? parseInt(hourMatch[1]) * 60 : 0) + (minMatch ? parseInt(minMatch[1]) : 0);
}

function parseTime(time?: string): number {
  if (!time) return Infinity;
  const match = time.match(/(\d{1,2}):(\d{2})/);
  if (!match) return Infinity;
  return parseInt(match[1]) * 60 + parseInt(match[2]);
}

/* ---- Single trip row ---- */
function TripRow({
  option,
  isSelected,
  isExpanded,
  onSelect,
  onAction,
  actionText,
}: {
  option: TripOption;
  isSelected: boolean;
  isExpanded: boolean;
  onSelect: () => void;
  onAction?: (id: string) => void;
  actionText?: string;
}) {
  const t = useT();
  const icon = TYPE_ICONS[option.type] || "📍";

  return (
    <motion.div
      layout
      className={cn(
        "rounded-2xl border transition-all duration-200 cursor-pointer overflow-hidden",
        isSelected
          ? "border-orange-300 bg-orange-50/30 shadow-[0_2px_12px_rgba(249,115,22,0.1)]"
          : "border-gray-100 bg-white hover:border-gray-200"
      )}
      onClick={onSelect}
    >
      <div className="p-4">
        {/* Carrier + Status */}
        {(option.carrier || option.status) && (
          <div className="flex items-center justify-between mb-3">
            {option.carrier && (
              <div className="flex items-center gap-1.5">
                <span className="text-base">{icon}</span>
                <span className="text-[13px] font-medium text-neutral-900">{option.carrier}</span>
              </div>
            )}
            {option.status && (
              <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-medium", STATUS_CLASSES[option.statusColor || "green"])}>
                {option.status}
              </span>
            )}
          </div>
        )}

        {/* Route */}
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            {option.from.time && <div className="text-xl font-semibold text-neutral-900 tabular-nums">{option.from.time}</div>}
            <div className="text-[12px] text-neutral-500 truncate mt-0.5">{option.from.name}</div>
          </div>

          <div className="flex flex-col items-center flex-shrink-0 px-2">
            <div className="flex items-center gap-1">
              <div className="w-8 h-[1px] bg-neutral-300" />
              <span className="text-base">{!option.carrier && icon}</span>
              <div className="w-8 h-[1px] bg-neutral-300" />
            </div>
            {option.duration && <span className="text-[10px] text-neutral-400 mt-0.5">{option.duration}</span>}
            {option.distance && <span className="text-[10px] text-neutral-400">{option.distance}</span>}
          </div>

          <div className="flex-1 min-w-0 text-right">
            {option.to.time && <div className="text-xl font-semibold text-neutral-900 tabular-nums">{option.to.time}</div>}
            <div className="text-[12px] text-neutral-500 truncate mt-0.5">{option.to.name}</div>
          </div>
        </div>

        {/* Tags + Price */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-1.5 flex-1 min-w-0 overflow-hidden">
            {(option.tags || []).map((tag, i) => (
              <span key={i} className="text-[10px] px-1.5 py-0.5 bg-gray-100 text-neutral-500 rounded-full whitespace-nowrap flex-shrink-0">
                {tag}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {option.price && <span className="text-base font-semibold text-orange-500">{option.price}</span>}
          </div>
        </div>
      </div>

      {/* Expanded actions */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-3 flex gap-2">
              {actionText && onAction && (
                <button
                  onClick={(e) => { e.stopPropagation(); onAction(option.id); }}
                  className="flex-1 py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-normal rounded-full active:scale-[0.98] transition-all duration-200 shadow-sm"
                >
                  {actionText}
                </button>
              )}
              <button
                onClick={(e) => { e.stopPropagation(); onAction?.(option.id); }}
                className="flex-1 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-600 text-xs font-normal rounded-full transition-colors"
              >
                  {t.primitives.viewDetails}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ---- Main TripCard ---- */
export function TripCard({
  id,
  type,
  from,
  to,
  duration,
  distance,
  price,
  carrier,
  tags = [],
  status,
  statusColor = "green",
  actionText,
  options,
  sortable = true,
  onAction,
}: TripCardProps) {
  const t = useT();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortKey>("default");

  const sortOptions: { key: SortKey; label: string }[] = [
    { key: "default", label: t.primitives.default_ },
    { key: "departure", label: t.primitives.departureTime },
    { key: "price", label: t.primitives.price },
    { key: "duration", label: t.primitives.duration },
  ];

  // If no options provided, treat the card itself as a single option
  const allOptions: TripOption[] = useMemo(() => {
    if (options && options.length > 0) return options;
    return [{ id, type, from, to, duration, distance, price, carrier, tags, status, statusColor }];
  }, [options, id, type, from, to, duration, distance, price, carrier, tags, status, statusColor]);

  const isMulti = allOptions.length > 1;

  const sortedOptions = useMemo(() => {
    if (sortBy === "default" || !isMulti) return allOptions;
    return [...allOptions].sort((a, b) => {
      switch (sortBy) {
        case "price": return parsePrice(a.price) - parsePrice(b.price);
        case "duration": return parseDuration(a.duration) - parseDuration(b.duration);
        case "departure": return parseTime(a.from.time) - parseTime(b.from.time);
        default: return 0;
      }
    });
  }, [allOptions, sortBy, isMulti]);

  const handleSelect = useCallback((optionId: string) => {
    setSelectedId((prev) => (prev === optionId ? null : optionId));
  }, []);

  // Single option: render classic TripCard
  if (!isMulti) {
    return (
      <TripRow
        option={allOptions[0]}
        isSelected={false}
        isExpanded={selectedId === allOptions[0].id}
        onSelect={() => handleSelect(allOptions[0].id)}
        onAction={onAction}
        actionText={actionText}
      />
    );
  }

  // Multi-option: render selector
  return (
    <div className="bg-gray-50 rounded-[20px] border border-gray-100 overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm">{TYPE_ICONS[type] || "📍"}</span>
          <span className="text-[15px] font-semibold text-neutral-900">
            {from.name} → {to.name}
          </span>
        </div>
        <span className="text-[11px] text-neutral-400">{`${allOptions.length}${t.primitives.options}`}</span>
      </div>

      {/* Sort tabs */}
      {sortable && (
        <div className="flex items-center gap-1 px-4 py-2 border-b border-gray-100 bg-white/50">
          {sortOptions.map((opt) => (
            <button
              key={opt.key}
              onClick={() => setSortBy(opt.key)}
              className={cn(
                "px-3 py-1 rounded-full text-[11px] font-normal transition-all duration-200",
                sortBy === opt.key
                  ? "bg-neutral-900 text-white"
                  : "text-neutral-500 hover:bg-neutral-100"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {/* Options */}
      <div className="p-3 space-y-2">
        {sortedOptions.map((option) => (
          <TripRow
            key={option.id}
            option={option}
            isSelected={selectedId === option.id}
            isExpanded={selectedId === option.id}
            onSelect={() => handleSelect(option.id)}
            onAction={onAction}
            actionText={actionText}
          />
        ))}
      </div>
    </div>
  );
}
