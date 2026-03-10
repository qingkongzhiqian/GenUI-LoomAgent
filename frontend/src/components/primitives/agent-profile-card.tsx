"use client";

import { cn } from "@/lib/utils";

export interface Capability {
  icon: string;
  label: string;
  description: string;
}

export interface ProfileStat {
  label: string;
  value: string;
}

export interface ProfileAction {
  id: string;
  label: string;
  variant?: "primary" | "secondary";
}

export interface AgentProfileCardProps {
  name: string;
  tagline: string;
  version?: string;
  status?: "online" | "offline";
  avatar?: string;
  greeting?: string;
  personality?: string[];
  capabilities?: Capability[];
  mcpServiceCount?: number;
  stats?: ProfileStat[];
  actions?: ProfileAction[];
  onAction?: (id: string) => void;
}

export function AgentProfileCard({
  name,
  tagline,
  greeting,
  personality = [],
  capabilities = [],
  status: _status = "online",
  stats = [],
  actions = [],
  onAction,
}: AgentProfileCardProps) {
  return (
    <div className="bg-gray-50 rounded-[20px] border border-gray-100 overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
      {/* ---- Header: Avatar + Identity ---- */}
      <div className="px-4 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          {/* Name & tagline */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-neutral-900">{name}</h2>
            </div>
            <p className="text-[11px] text-neutral-500 mt-0.5 font-light line-clamp-1">{tagline}</p>
          </div>
        </div>

        {/* Personality tags */}
        {personality.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {personality.map((trait, i) => (
              <span
                key={i}
                className="px-2 py-0.5 text-[10px] font-medium text-orange-600 bg-orange-50 rounded-full border border-orange-100/60"
              >
                {trait}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* ---- Greeting ---- */}
      {greeting && (
        <div className="px-4 py-3 border-b border-gray-100 bg-white">
          <p className="text-[12px] text-neutral-600 font-light leading-relaxed italic">
            &ldquo;{greeting}&rdquo;
          </p>
        </div>
      )}

      {/* ---- Stats ---- */}
      {stats.length > 0 && (
        <div className="flex divide-x divide-gray-100 border-b border-gray-100 bg-white">
          {stats.map((stat, i) => (
            <div key={i} className="flex-1 py-2.5 text-center">
              <div className="text-sm font-semibold text-neutral-900">{stat.value}</div>
              <div className="text-[10px] text-neutral-400 mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* ---- Capabilities ---- */}
      {capabilities.length > 0 && (
        <div className="divide-y divide-gray-100">
          {capabilities.map((cap, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-2.5 bg-white">
              <div className="w-8 h-8 rounded-xl bg-orange-50 border border-orange-100/40 flex items-center justify-center flex-shrink-0">
                <span className="text-[14px] leading-none">{cap.icon}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[12px] font-medium text-neutral-800">{cap.label}</div>
                <div className="text-[10px] text-neutral-400 font-light">{cap.description}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ---- Actions ---- */}
      {actions.length > 0 && (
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
