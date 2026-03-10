"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";

export interface DataListItem {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  image?: string;
  icon?: string;
  badge?: string;
  badgeColor?: string;
  meta?: string[];
  value?: string;
  valueColor?: string;
  link?: string;
  actionText?: string;
}

export interface DataListProps {
  title?: string;
  subtitle?: string;
  items: DataListItem[];
  variant?: "default" | "compact" | "media" | "numbered";
  emptyText?: string;
  showMore?: boolean;
  searchable?: boolean;
  expandable?: boolean;
  /** Initial search keyword shown in the submit-search bar (enables re-search mode) */
  searchKeyword?: string;
  onItemAction?: (id: string) => void;
  onShowMore?: () => void;
  /** Fires when user submits a new keyword; triggers a new conversation turn */
  onSearch?: (query: string) => void;
}

const BADGE_COLORS: Record<string, string> = {
  orange: "bg-orange-50 text-orange-600",
  green: "bg-emerald-50 text-emerald-600",
  red: "bg-red-50 text-red-600",
  blue: "bg-blue-50 text-blue-600",
  gray: "bg-gray-100 text-gray-500",
};

function Badge({ text, color = "orange" }: { text: string; color?: string }) {
  return (
    <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full font-medium", BADGE_COLORS[color] || BADGE_COLORS.orange)}>
      {text}
    </span>
  );
}

function Placeholder() {
  return (
    <div className="w-full h-full flex items-center justify-center text-neutral-300">
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    </div>
  );
}

function ValueDisplay({ value, color }: { value: string; color?: string }) {
  const colorClass = color === "red" ? "text-red-500" : color === "green" ? "text-emerald-500" : color === "orange" ? "text-orange-500" : "text-neutral-900";
  return <span className={cn("text-base font-semibold whitespace-nowrap", colorClass)}>{value}</span>;
}

/* ========= Default variant (with expand) ========= */
function DefaultItem({ item, onAction, expandable }: { item: DataListItem; onAction?: (id: string) => void; expandable?: boolean }) {
  const t = useT();
  const [expanded, setExpanded] = useState(false);
  const hasExpandContent = expandable && item.description && item.description.length > 60;

  return (
    <div
      className={cn(
        "bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-gray-100 hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-all duration-300 group",
        hasExpandContent && "cursor-pointer"
      )}
      onClick={() => hasExpandContent && setExpanded((prev) => !prev)}
    >
      <div className="flex gap-3 p-3">
        {(item.image || item.icon) && (
          <div className="relative w-20 h-20 flex-shrink-0 bg-neutral-100 rounded-xl overflow-hidden">
            {item.image ? (
              <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-2xl">{item.icon}</div>
            )}
            {item.badge && (
              <div className="absolute top-1 left-1"><Badge text={item.badge} color={item.badgeColor} /></div>
            )}
          </div>
        )}

        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-normal text-neutral-900 line-clamp-2 text-[13px] leading-snug">{item.title}</h3>
              {hasExpandContent && (
                <svg
                  className={cn("w-4 h-4 text-neutral-300 flex-shrink-0 mt-0.5 transition-transform duration-200", expanded && "rotate-180")}
                  fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              )}
            </div>
            {item.subtitle && <p className="text-[11px] text-neutral-500 mt-0.5 truncate">{item.subtitle}</p>}
            {item.description && !hasExpandContent && (
              <p className="text-[11px] text-neutral-400 mt-1 line-clamp-2 leading-relaxed">{item.description}</p>
            )}
            {item.description && hasExpandContent && !expanded && (
              <p className="text-[11px] text-neutral-400 mt-1 line-clamp-2 leading-relaxed">{item.description}</p>
            )}
            {!item.image && !item.icon && item.badge && (
              <div className="mt-1"><Badge text={item.badge} color={item.badgeColor} /></div>
            )}
          </div>

          <div className="flex items-end justify-between mt-1.5">
            <div>
              {item.value && <ValueDisplay value={item.value} color={item.valueColor} />}
              {item.meta && item.meta.length > 0 && (
                <div className="flex items-center gap-2 text-[11px] text-neutral-400 mt-0.5">
                  {item.meta.map((m, i) => (<span key={i}>{m}</span>))}
                </div>
              )}
            </div>
            {(item.actionText || item.link) && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (item.link) window.open(item.link, "_blank");
                  onAction?.(item.id);
                }}
                className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white text-[11px] font-light rounded-full active:scale-95 transition-all duration-200 whitespace-nowrap"
              >
                {item.actionText || t.primitives.view}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Expanded description */}
      <AnimatePresence>
        {expanded && hasExpandContent && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 pt-0">
              <div className="p-3 bg-gray-50 rounded-xl">
                <p className="text-[12px] text-neutral-600 leading-relaxed whitespace-pre-wrap">
                  {item.description}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ========= Compact variant ========= */
function CompactItem({ item }: { item: DataListItem; onAction?: (id: string) => void }) {
  const t = useT();
  const [expanded, setExpanded] = useState(false);
  const hasDetail = !!(item.description || item.link);

  return (
    <div className="rounded-xl transition-colors duration-200">
      <button
        onClick={() => hasDetail && setExpanded((prev) => !prev)}
        className={cn(
          "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors duration-200 text-left group",
          hasDetail && "hover:bg-gray-50",
        )}
      >
        {(item.image || item.icon) && (
          <div className="w-9 h-9 flex-shrink-0 rounded-lg bg-neutral-100 overflow-hidden flex items-center justify-center">
            {item.image ? (
              <img src={item.image} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-base">{item.icon}</span>
            )}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[13px] font-normal text-neutral-900 truncate">{item.title}</span>
            {item.badge && <Badge text={item.badge} color={item.badgeColor} />}
          </div>
          {item.subtitle && <span className="text-[11px] text-neutral-500 truncate block">{item.subtitle}</span>}
          {!expanded && item.meta && item.meta.length > 0 && (
            <div className="flex items-center gap-2 text-[10px] text-neutral-400 mt-0.5">
              {item.meta.map((m, i) => (<span key={i}>{m}</span>))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {item.value && <ValueDisplay value={item.value} color={item.valueColor} />}
          {hasDetail && (
            <svg
              className={cn("w-3.5 h-3.5 text-neutral-300 transition-transform duration-200", expanded && "rotate-180")}
              fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          )}
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mx-3 mb-2.5">
              <div className="bg-white rounded-xl border border-gray-100 p-3">
                {item.description && (
                  <p className="text-[12px] text-neutral-600 leading-relaxed">{item.description}</p>
                )}
                {item.meta && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {item.meta.map((m, i) => (
                      <span key={i} className="text-[10px] text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">{m}</span>
                    ))}
                  </div>
                )}
                {item.link && (
                  <button
                    onClick={(e) => { e.stopPropagation(); window.open(item.link, "_blank"); }}
                    className="mt-3 w-full py-2 bg-neutral-900 hover:bg-neutral-800 text-white text-[11px] font-light rounded-full active:scale-95 transition-all duration-200"
                  >
                    {t.primitives.viewOriginal}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ========= Media variant ========= */
function MediaItem({ item, onAction }: { item: DataListItem; onAction?: (id: string) => void }) {
  const t = useT();
  return (
    <div className="bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-gray-100 overflow-hidden hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-all duration-300 group">
      <div className="relative aspect-[4/3] bg-neutral-100 overflow-hidden">
        {item.image ? (
          <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (<Placeholder />)}
        {item.badge && (<div className="absolute top-2 left-2"><Badge text={item.badge} color={item.badgeColor} /></div>)}
      </div>
      <div className="p-3">
        <h3 className="text-[13px] font-normal text-neutral-900 line-clamp-2">{item.title}</h3>
        {item.value && <div className="mt-1"><ValueDisplay value={item.value} color={item.valueColor} /></div>}
        {item.meta && (
          <div className="flex gap-2 text-[10px] text-neutral-400 mt-1">
            {item.meta.map((m, i) => (<span key={i}>{m}</span>))}
          </div>
        )}
        {(item.actionText || item.link) && (
          <button
            onClick={() => { if (item.link) window.open(item.link, "_blank"); onAction?.(item.id); }}
            className="mt-2 w-full py-2 bg-neutral-900 hover:bg-neutral-800 text-white text-[11px] font-light rounded-full active:scale-95 transition-all duration-200"
          >
            {item.actionText || t.primitives.view}
          </button>
        )}
      </div>
    </div>
  );
}

/* ========= Numbered variant ========= */
function NumberedItem({ item, index }: { item: DataListItem; index: number; onAction?: (id: string) => void }) {
  const t = useT();
  const [expanded, setExpanded] = useState(false);
  const hasDetail = !!(item.description || item.link);

  return (
    <div className="rounded-xl transition-colors duration-200">
      <button
        onClick={() => hasDetail && setExpanded((prev) => !prev)}
        className={cn(
          "w-full flex items-start gap-3 px-3 py-2.5 rounded-xl transition-colors duration-200 text-left",
          hasDetail && "hover:bg-gray-50",
        )}
      >
        <span className={cn(
          "w-6 h-6 flex-shrink-0 rounded-full flex items-center justify-center text-[11px] font-semibold",
          index < 3 ? "bg-orange-500 text-white" : "bg-gray-200 text-gray-500"
        )}>
          {index + 1}
        </span>
        <div className="flex-1 min-w-0">
          <span className="text-[13px] text-neutral-900 line-clamp-2">{item.title}</span>
          {!expanded && item.description && <p className="text-[11px] text-neutral-400 mt-0.5 line-clamp-1">{item.description}</p>}
          {!expanded && item.meta && (
            <div className="flex flex-wrap gap-1.5 mt-1">
              {item.meta.map((m, i) => (
                <span key={i} className="text-[10px] text-neutral-400 bg-gray-100 px-1.5 py-0.5 rounded-full">{m}</span>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {item.value && <ValueDisplay value={item.value} color={item.valueColor} />}
          {hasDetail && (
            <svg
              className={cn("w-3.5 h-3.5 text-neutral-300 transition-transform duration-200", expanded && "rotate-180")}
              fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          )}
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="ml-12 mr-3 mb-2.5">
              <div className="bg-white rounded-xl border border-gray-100 p-3">
                {item.description && (
                  <p className="text-[12px] text-neutral-600 leading-relaxed whitespace-pre-wrap">{item.description}</p>
                )}
                {item.meta && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {item.meta.map((m, i) => (
                      <span key={i} className="text-[10px] text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">{m}</span>
                    ))}
                  </div>
                )}
                {item.link && (
                  <button
                    onClick={(e) => { e.stopPropagation(); window.open(item.link, "_blank"); }}
                    className="mt-3 w-full py-2 bg-neutral-900 hover:bg-neutral-800 text-white text-[11px] font-light rounded-full active:scale-95 transition-all duration-200"
                  >
                    {t.primitives.viewOriginal}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ========= Main DataList ========= */
export function DataList({
  title,
  subtitle,
  items,
  variant = "default",
  emptyText,
  showMore = false,
  searchable = false,
  expandable = true,
  searchKeyword,
  onItemAction,
  onShowMore,
  onSearch,
}: DataListProps) {
  const t = useT();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const [submitQuery, setSubmitQuery] = useState(searchKeyword || "");
  const hasReSearch = !!onSearch;

  // Auto-derive category tabs from badge values
  const tabs = useMemo(() => {
    const categories = new Map<string, number>();
    for (const item of items) {
      if (item.badge) {
        categories.set(item.badge, (categories.get(item.badge) || 0) + 1);
      }
    }
    return Array.from(categories.entries())
      .filter(([, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([label]) => label);
  }, [items]);

  const filteredItems = useMemo(() => {
    let result = items;

    if (activeTab) {
      result = result.filter((item) => item.badge === activeTab);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle?.toLowerCase().includes(q) ||
          item.description?.toLowerCase().includes(q)
      );
    }

    return result;
  }, [items, searchQuery, activeTab]);

  const showSearch = searchable && items.length > 3;
  const showTabs = tabs.length >= 2;

  if (items.length === 0) {
    return (
      <div className="bg-gray-50 rounded-[20px] p-8 text-center border border-gray-100 shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
        <p className="text-neutral-400 font-light">{emptyText || t.primitives.noData}</p>
      </div>
    );
  }

  const handleReSearch = () => {
    const q = submitQuery.trim();
    if (q && onSearch) onSearch(q);
  };

  const isEmbedded = !title && !subtitle && !hasReSearch;

  return (
    <div className={cn(
      "rounded-[20px] overflow-hidden",
      isEmbedded
        ? "bg-white/60 border border-gray-100/80"
        : "bg-gray-50 border border-gray-100 shadow-[0_4px_16px_rgba(0,0,0,0.04)]",
    )}>
      {/* Re-search bar */}
      {hasReSearch && (
        <div className="px-4 pt-3 pb-2 border-b border-gray-100">
          {title && <h2 className="text-[15px] font-semibold text-neutral-900 mb-1">{title}</h2>}
          {subtitle && <p className="text-[12px] text-neutral-500 leading-relaxed mb-2">{subtitle}</p>}
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => { e.preventDefault(); handleReSearch(); }}
          >
            <div className="flex items-center flex-1 gap-2 bg-white border border-gray-200 rounded-xl px-3 focus-within:border-orange-300 focus-within:ring-1 focus-within:ring-orange-100 transition-all">
              <svg className="w-4 h-4 text-neutral-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={submitQuery}
                onChange={(e) => setSubmitQuery(e.target.value)}
                placeholder={t.primitives.searchPlaceholder}
                className="w-full py-2 text-[13px] bg-transparent outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={!submitQuery.trim()}
              className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 disabled:bg-neutral-300 text-white text-[12px] font-medium rounded-xl active:scale-95 transition-all duration-200 whitespace-nowrap"
            >
              {t.common.search}
            </button>
          </form>
        </div>
      )}

      {/* Header (title + client-side filter) — hidden in embedded/section mode */}
      {!hasReSearch && !isEmbedded && (title || subtitle || showSearch) && (
        <div className="px-4 py-3 border-b border-gray-100">
          <div className="flex items-center justify-between gap-3">
            {title && <h2 className="text-[15px] font-semibold text-neutral-900">{title}</h2>}
            {showSearch && (
              <div className="relative flex-1 max-w-[200px]">
                <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.primitives.filterPlaceholder}
                  className="w-full pl-8 pr-3 py-1.5 text-[12px] bg-white border border-gray-200 rounded-full outline-none focus:border-neutral-400 transition-colors"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            )}
          </div>
          {subtitle && (
            <p className="mt-1.5 text-[12px] text-neutral-500 leading-relaxed">{subtitle}</p>
          )}
        </div>
      )}

      {/* Category tabs — hidden in embedded/section mode */}
      {showTabs && !isEmbedded && (
        <div className="flex items-center gap-1 px-4 py-2 border-b border-gray-100 bg-white/50 overflow-x-auto">
          <button
            onClick={() => setActiveTab(null)}
            className={cn(
              "px-3 py-1 rounded-full text-[11px] font-normal transition-all duration-200 whitespace-nowrap",
              activeTab === null
                ? "bg-neutral-900 text-white"
                : "text-neutral-500 hover:bg-neutral-100"
            )}
          >
            {t.primitives.all}
          </button>
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(activeTab === tab ? null : tab)}
              className={cn(
                "px-3 py-1 rounded-full text-[11px] font-normal transition-all duration-200 whitespace-nowrap",
                activeTab === tab
                  ? "bg-neutral-900 text-white"
                  : "text-neutral-500 hover:bg-neutral-100"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      )}

      {/* Items */}
      <div className="p-3">
        {filteredItems.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-sm text-neutral-400 font-light">
              {searchQuery ? t.primitives.notFound(searchQuery) : t.primitives.noFilterResult}
            </p>
            {(searchQuery || activeTab) && (
              <button
                onClick={() => { setSearchQuery(""); setActiveTab(null); }}
                className="mt-2 text-xs text-orange-500 hover:text-orange-600"
              >
                {t.primitives.clearFilter}
              </button>
            )}
          </div>
        ) : variant === "media" ? (
          <div className="grid grid-cols-2 gap-3">
            {filteredItems.map((item) => (
              <MediaItem key={item.id} item={item} onAction={onItemAction} />
            ))}
          </div>
        ) : variant === "compact" ? (
          <div className="divide-y divide-gray-100">
            {filteredItems.map((item) => (
              <CompactItem key={item.id} item={item} onAction={onItemAction} />
            ))}
          </div>
        ) : variant === "numbered" ? (
          <div className="divide-y divide-gray-100">
            {filteredItems.map((item, i) => (
              <NumberedItem key={item.id} item={item} index={i} onAction={onItemAction} />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredItems.map((item) => (
              <DefaultItem key={item.id} item={item} onAction={onItemAction} expandable={expandable} />
            ))}
          </div>
        )}

        {/* Filter count */}
        {(searchQuery || activeTab) && filteredItems.length > 0 && (
          <p className="mt-2 text-[11px] text-neutral-400 text-center">
            {t.primitives.showing(filteredItems.length, items.length)}
          </p>
        )}

        {showMore && (
          <button
            onClick={onShowMore}
            className="mt-3 w-full py-2.5 text-center text-orange-500 hover:bg-orange-50/50 rounded-2xl transition-all duration-300 text-sm font-light"
          >
            {t.primitives.viewMore}
          </button>
        )}
      </div>
    </div>
  );
}
