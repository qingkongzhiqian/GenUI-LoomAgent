"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";

export interface POIItem {
  id: string;
  name: string;
  type?: string;
  category?: string;
  address?: string;
  distance?: string;
  distanceMeters?: number;
  rating?: number;
  ratingCount?: number;
  priceLevel?: string;
  openStatus?: "open" | "closed" | "unknown";
  openTime?: string;
  phone?: string;
  image?: string;
  tags?: string[];
  link?: string;
}

export interface POIListProps {
  title?: string;
  items: POIItem[];
  onItemAction?: (id: string) => void;
}

type SortKey = "default" | "distance" | "rating";

const OPEN_STATUS_CLASSES: Record<string, string> = {
  open: "text-emerald-600 bg-emerald-50",
  closed: "text-red-500 bg-red-50",
  unknown: "",
};

function formatDistance(meters?: number, text?: string): string {
  if (text) return text;
  if (!meters) return "";
  if (meters < 1000) return `${meters}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}

function RatingStars({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <svg
          key={i}
          className={cn("w-3 h-3", i < full ? "text-orange-400" : i === full && half ? "text-orange-300" : "text-gray-200")}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
      <span className="text-[11px] text-neutral-500 ml-0.5">{rating.toFixed(1)}</span>
    </div>
  );
}

function POICard({
  item,
  onAction,
}: {
  item: POIItem;
  onAction?: (id: string) => void;
}) {
  const t = useT();
  const [expanded, setExpanded] = useState(false);
  const dist = formatDistance(item.distanceMeters, item.distance);
  const openStatusKey = item.openStatus || "unknown";
  const statusLabel = openStatusKey === "open" ? t.primitives.open : openStatusKey === "closed" ? t.primitives.closed : "";
  const statusClass = OPEN_STATUS_CLASSES[openStatusKey] || "";

  return (
    <motion.div
      layout
      className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-all duration-200 overflow-hidden cursor-pointer group"
      onClick={() => setExpanded((prev) => !prev)}
    >
      <div className="flex gap-3 p-3.5">
        {/* Icon / Image */}
        <div className="w-12 h-12 flex-shrink-0 rounded-xl bg-orange-50 flex items-center justify-center overflow-hidden">
          {item.image ? (
            <img src={item.image} alt="" className="w-full h-full object-cover" />
          ) : (
            <span className="text-xl">
              {item.category?.includes("餐") || item.type?.includes("餐") ? "🍽️"
                : item.category?.includes("酒店") || item.type?.includes("酒店") ? "🏨"
                : item.category?.includes("景") ? "🏞️"
                : item.category?.includes("停车") ? "🅿️"
                : item.category?.includes("加油") ? "⛽"
                : item.category?.includes("医") ? "🏥"
                : item.category?.includes("学") || item.type?.includes("学") ? "🏫"
                : "📍"}
            </span>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[13px] font-medium text-neutral-900 line-clamp-1">
              {item.name}
            </h3>
            {dist && (
              <span className="text-[11px] text-orange-500 font-medium flex-shrink-0 whitespace-nowrap">
                {dist}
              </span>
            )}
          </div>

          {/* Rating + Status */}
          <div className="flex items-center gap-2 mt-1">
            {item.rating !== undefined && item.rating > 0 && (
              <RatingStars rating={item.rating} />
            )}
            {item.ratingCount !== undefined && (
              <span className="text-[10px] text-neutral-400">
                ({item.ratingCount})
              </span>
            )}
            {statusLabel && (
              <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full font-medium", statusClass)}>
                {statusLabel}
              </span>
            )}
            {item.priceLevel && (
              <span className="text-[10px] text-neutral-400">{item.priceLevel}</span>
            )}
          </div>

          {/* Address */}
          {item.address && (
            <p className="text-[11px] text-neutral-400 mt-1 truncate">{item.address}</p>
          )}

          {/* Tags */}
          {(item.tags || []).length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {item.tags!.slice(0, 4).map((tag, i) => (
                <span key={i} className="text-[10px] px-1.5 py-0.5 rounded-full bg-gray-100 text-neutral-500">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Expanded actions */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-3.5 pb-3.5 space-y-2">
              {/* Details */}
              <div className="bg-gray-50 rounded-xl p-3 space-y-1.5">
                {item.openTime && (
                  <div className="flex items-center gap-2 text-[11px]">
                    <svg className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-neutral-600">{item.openTime}</span>
                  </div>
                )}
                {item.phone && (
                  <div className="flex items-center gap-2 text-[11px]">
                    <svg className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                    </svg>
                    <a href={`tel:${item.phone}`} className="text-blue-600" onClick={(e) => e.stopPropagation()}>
                      {item.phone}
                    </a>
                  </div>
                )}
                {item.address && (
                  <div className="flex items-center gap-2 text-[11px]">
                    <svg className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                    </svg>
                    <span className="text-neutral-600">{item.address}</span>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                {item.link && (
                  <button
                    onClick={(e) => { e.stopPropagation(); window.open(item.link, "_blank"); }}
                    className="flex-1 py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-normal rounded-full active:scale-[0.98] transition-all shadow-sm"
                  >
                    {t.primitives.navigate}
                  </button>
                )}
                <button
                  onClick={(e) => { e.stopPropagation(); onAction?.(item.id); }}
                  className="flex-1 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-600 text-xs font-normal rounded-full transition-colors"
                >
                  {t.primitives.learnMore}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function POIList({ title, items, onItemAction }: POIListProps) {
  const t = useT();
  const [sortBy, setSortBy] = useState<SortKey>("default");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const sortOptions: { key: SortKey; label: string }[] = [
    { key: "default", label: t.primitives.comprehensive },
    { key: "distance", label: t.primitives.nearest },
    { key: "rating", label: t.primitives.highestRated },
  ];

  const categories = useMemo(() => {
    const cats = new Map<string, number>();
    for (const item of items) {
      const cat = item.category || item.type;
      if (cat) cats.set(cat, (cats.get(cat) || 0) + 1);
    }
    return Array.from(cats.entries())
      .filter(([, count]) => count >= 1)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([label]) => label);
  }, [items]);

  const processed = useMemo(() => {
    let result = items;

    if (activeCategory) {
      result = result.filter(
        (item) => item.category === activeCategory || item.type === activeCategory,
      );
    }

    if (sortBy === "distance") {
      result = [...result].sort((a, b) => (a.distanceMeters ?? Infinity) - (b.distanceMeters ?? Infinity));
    } else if (sortBy === "rating") {
      result = [...result].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    }

    return result;
  }, [items, sortBy, activeCategory]);

  const showTabs = categories.length >= 2;

  if (items.length === 0) {
    return (
      <div className="bg-gray-50 rounded-[20px] p-8 text-center border border-gray-100 shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
        <p className="text-neutral-400 font-light">{t.primitives.noNearbyPOI}</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 rounded-[20px] border border-gray-100 overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm">📍</span>
          <h2 className="text-[15px] font-semibold text-neutral-900">
            {title || t.primitives.nearbyPlaces}
          </h2>
        </div>
        <span className="text-[11px] text-neutral-400">
          {`${items.length}${t.primitives.results}`}
        </span>
      </div>

      {/* Sort */}
      {items.length > 1 && (
        <div className="flex items-center gap-1 px-4 py-2 border-b border-gray-100 bg-white/50">
          {sortOptions.map((opt) => (
            <button
              key={opt.key}
              onClick={() => setSortBy(opt.key)}
              className={cn(
                "px-3 py-1 rounded-full text-[11px] font-normal transition-all duration-200",
                sortBy === opt.key
                  ? "bg-neutral-900 text-white"
                  : "text-neutral-500 hover:bg-neutral-100",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {/* Category tabs */}
      {showTabs && (
        <div className="flex items-center gap-1.5 px-4 py-2 border-b border-gray-100 overflow-x-auto">
          <button
            onClick={() => setActiveCategory(null)}
            className={cn(
              "px-2.5 py-0.5 rounded-full text-[11px] font-normal transition-all whitespace-nowrap border",
              activeCategory === null
                ? "bg-orange-50 text-orange-600 border-orange-200"
                : "bg-white text-neutral-500 border-gray-200",
            )}
          >
            {t.primitives.all}
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
              className={cn(
                "px-2.5 py-0.5 rounded-full text-[11px] font-normal transition-all whitespace-nowrap border",
                activeCategory === cat
                  ? "bg-orange-50 text-orange-600 border-orange-200"
                  : "bg-white text-neutral-500 border-gray-200",
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* POI cards */}
      <div className="p-3 space-y-2">
        {processed.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-sm text-neutral-400 font-light">{t.primitives.noFilterPOI}</p>
            <button
              onClick={() => { setSortBy("default"); setActiveCategory(null); }}
              className="mt-2 text-xs text-orange-500"
            >
              {t.primitives.clearFilter}
            </button>
          </div>
        ) : (
          processed.map((item) => (
            <POICard key={item.id} item={item} onAction={onItemAction} />
          ))
        )}

        {(activeCategory || sortBy !== "default") && processed.length > 0 && (
          <p className="mt-1 text-[11px] text-neutral-400 text-center">
            {t.primitives.showingPOI(processed.length, items.length)}
          </p>
        )}
      </div>
    </div>
  );
}
