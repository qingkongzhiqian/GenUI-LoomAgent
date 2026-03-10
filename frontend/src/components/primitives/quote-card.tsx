"use client";

import { cn } from "@/lib/utils";
import { useT } from "@/i18n";

export interface QuoteCardProps {
  content: string;
  source?: string;
  sourceUrl?: string;
  author?: string;
  variant?: "quote" | "definition" | "fact" | "formula";
  label?: string;
}

const VARIANT_STYLES: Record<
  string,
  { border: string; bg: string; icon: string; labelKey: "definition" | "knowledgePoint" | "formula" | "" }
> = {
  quote: { border: "border-l-orange-400", bg: "bg-orange-50/50", icon: "❝", labelKey: "" },
  definition: { border: "border-l-blue-400", bg: "bg-blue-50/50", icon: "📖", labelKey: "definition" },
  fact: { border: "border-l-emerald-400", bg: "bg-emerald-50/50", icon: "✦", labelKey: "knowledgePoint" },
  formula: { border: "border-l-violet-400", bg: "bg-violet-50/50", icon: "𝑓", labelKey: "formula" },
};

export function QuoteCard({
  content,
  source,
  sourceUrl,
  author,
  variant = "quote",
  label,
}: QuoteCardProps) {
  const t = useT();
  const style = VARIANT_STYLES[variant] || VARIANT_STYLES.quote;
  const variantLabels: Record<string, string> = {
    definition: t.primitives.definition,
    fact: t.primitives.knowledgePoint,
    formula: t.primitives.formula,
  };
  const displayLabel = label || variantLabels[variant] || "";

  return (
    <div
      className={cn(
        "rounded-[20px] border border-gray-100 overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.04)]",
        style.bg,
      )}
    >
      <div className={cn("border-l-[3px] px-5 py-4", style.border)}>
        {/* Label */}
        {displayLabel && (
          <div className="flex items-center gap-1.5 mb-2">
            <span className="text-sm">{style.icon}</span>
            <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wide">
              {displayLabel}
            </span>
          </div>
        )}

        {/* Content */}
        <div
          className={cn(
            "text-[13px] leading-relaxed text-neutral-800",
            variant === "quote" && "italic",
            variant === "formula" && "font-mono text-[13px]",
          )}
        >
          {variant === "quote" && !displayLabel && (
            <span className="text-orange-300 text-base leading-none mr-1">❝</span>
          )}
          {content}
        </div>

        {/* Attribution */}
        {(author || source) && (
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-neutral-400">
            {author && (
              <span className="font-medium text-neutral-500">— {author}</span>
            )}
            {author && source && <span>·</span>}
            {source && (
              sourceUrl ? (
                <a
                  href={sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-500 transition-colors underline decoration-dotted underline-offset-2"
                >
                  {source}
                </a>
              ) : (
                <span>{source}</span>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}
