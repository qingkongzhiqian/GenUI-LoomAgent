"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export interface LinkPreviewItem {
  id: string;
  url: string;
  title: string;
  description?: string;
  siteName?: string;
  favicon?: string;
  image?: string;
  badge?: string;
  badgeColor?: string;
}

export interface LinkPreviewProps {
  title?: string;
  items: LinkPreviewItem[];
  onItemAction?: (id: string) => void;
}

const BADGE_COLORS: Record<string, string> = {
  orange: "bg-orange-50 text-orange-600",
  green: "bg-emerald-50 text-emerald-600",
  blue: "bg-blue-50 text-blue-600",
  red: "bg-red-50 text-red-600",
  gray: "bg-gray-100 text-gray-500",
};

function FaviconFallback({ siteName }: { siteName: string }) {
  const letter = siteName.charAt(0).toUpperCase();
  return (
    <div className="w-5 h-5 rounded bg-neutral-200 flex items-center justify-center text-[10px] font-bold text-neutral-500 flex-shrink-0">
      {letter}
    </div>
  );
}

function LinkCard({
  item,
  onAction,
}: {
  item: LinkPreviewItem;
  onAction?: (id: string) => void;
}) {
  const [faviconError, setFaviconError] = useState(false);
  const [imgError, setImgError] = useState(false);
  const displayDomain = (() => {
    try {
      return new URL(item.url).hostname.replace(/^www\./, "");
    } catch {
      return item.siteName || item.url;
    }
  })();

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:border-gray-200 transition-all duration-300 group"
      onClick={(e) => {
        if (onAction) {
          e.preventDefault();
          onAction(item.id);
        }
      }}
    >
      {/* OG Image */}
      {item.image && !imgError && (
        <div className="relative w-full h-32 bg-gray-100 overflow-hidden">
          <img
            src={item.image}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
          />
          {item.badge && (
            <div className="absolute top-2 left-2">
              <span
                className={cn(
                  "text-[10px] px-1.5 py-0.5 rounded-full font-medium",
                  BADGE_COLORS[item.badgeColor || "blue"] || BADGE_COLORS.blue,
                )}
              >
                {item.badge}
              </span>
            </div>
          )}
        </div>
      )}

      <div className="p-3.5">
        {/* Site info */}
        <div className="flex items-center gap-2 mb-1.5">
          {item.favicon && !faviconError ? (
            <img
              src={item.favicon}
              alt=""
              className="w-4 h-4 rounded flex-shrink-0"
              onError={() => setFaviconError(true)}
            />
          ) : (
            <FaviconFallback siteName={item.siteName || displayDomain} />
          )}
          <span className="text-[11px] text-neutral-400 truncate">
            {item.siteName || displayDomain}
          </span>
          {item.badge && !item.image && (
            <span
              className={cn(
                "text-[10px] px-1.5 py-0.5 rounded-full font-medium ml-auto flex-shrink-0",
                BADGE_COLORS[item.badgeColor || "blue"] || BADGE_COLORS.blue,
              )}
            >
              {item.badge}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="text-[13px] font-medium text-neutral-900 line-clamp-2 leading-snug group-hover:text-blue-600 transition-colors">
          {item.title}
        </h3>

        {/* Description */}
        {item.description && (
          <p className="mt-1 text-[12px] text-neutral-500 line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        )}

        {/* URL */}
        <div className="mt-2 flex items-center gap-1 text-[11px] text-blue-400 truncate">
          <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
          <span className="truncate">{displayDomain}</span>
        </div>
      </div>
    </a>
  );
}

export function LinkPreview({
  title,
  items,
  onItemAction,
}: LinkPreviewProps) {
  if (!items || items.length === 0) return null;

  return (
    <div className="bg-gray-50 rounded-[20px] border border-gray-100 overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
      {title && (
        <div className="px-4 py-3 border-b border-gray-100">
          <h2 className="text-[15px] font-semibold text-neutral-900">{title}</h2>
        </div>
      )}
      <div className={cn("p-3", items.length === 1 ? "" : "space-y-2")}>
        {items.map((item) => (
          <LinkCard key={item.id} item={item} onAction={onItemAction} />
        ))}
      </div>
    </div>
  );
}
