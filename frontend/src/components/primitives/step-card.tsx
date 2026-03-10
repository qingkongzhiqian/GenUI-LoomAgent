"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export interface StepItem {
  id: string;
  title: string;
  description?: string;
  tip?: string;
  image?: string;
}

export interface StepCardProps {
  title?: string;
  steps: StepItem[];
  variant?: "numbered" | "timeline";
  onStepAction?: (id: string) => void;
}

function StepNumbered({
  step,
  index,
  total,
  onAction,
}: {
  step: StepItem;
  index: number;
  total: number;
  onAction?: (id: string) => void;
}) {
  const [imgError, setImgError] = useState(false);
  const isLast = index === total - 1;

  return (
    <div className="flex gap-3">
      {/* Left indicator */}
      <div className="flex flex-col items-center flex-shrink-0">
        <div
          className={cn(
            "w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold",
            "bg-orange-500 text-white",
          )}
        >
          {index + 1}
        </div>
        {!isLast && <div className="w-px flex-1 bg-orange-200 mt-1" />}
      </div>

      {/* Content */}
      <div className={cn("flex-1 min-w-0", !isLast && "pb-5")}>
        <h4
          className={cn(
            "text-[13px] font-medium text-neutral-900 leading-7",
            onAction && "cursor-pointer hover:text-orange-600 transition-colors",
          )}
          onClick={() => onAction?.(step.id)}
        >
          {step.title}
        </h4>
        {step.description && (
          <p className="mt-1 text-[12px] text-neutral-500 leading-relaxed">
            {step.description}
          </p>
        )}
        {step.tip && (
          <div className="mt-2 flex items-start gap-1.5 text-[11px] text-amber-600 bg-amber-50 rounded-lg px-2.5 py-1.5">
            <span className="flex-shrink-0 mt-px">💡</span>
            <span>{step.tip}</span>
          </div>
        )}
        {step.image && !imgError && (
          <div className="mt-2 rounded-xl overflow-hidden border border-gray-100">
            <img
              src={step.image}
              alt={step.title}
              className="w-full h-auto max-h-40 object-cover"
              onError={() => setImgError(true)}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function StepTimeline({
  step,
  index,
  total,
  onAction,
}: {
  step: StepItem;
  index: number;
  total: number;
  onAction?: (id: string) => void;
}) {
  const isLast = index === total - 1;

  return (
    <div className="flex gap-3">
      {/* Left indicator */}
      <div className="flex flex-col items-center flex-shrink-0">
        <div className="w-2.5 h-2.5 rounded-full bg-orange-400 mt-1.5 ring-4 ring-orange-100" />
        {!isLast && <div className="w-px flex-1 bg-gray-200 mt-1" />}
      </div>

      {/* Content */}
      <div className={cn("flex-1 min-w-0", !isLast && "pb-4")}>
        <h4
          className={cn(
            "text-[13px] font-medium text-neutral-900",
            onAction && "cursor-pointer hover:text-orange-600 transition-colors",
          )}
          onClick={() => onAction?.(step.id)}
        >
          {step.title}
        </h4>
        {step.description && (
          <p className="mt-0.5 text-[12px] text-neutral-500 leading-relaxed">
            {step.description}
          </p>
        )}
        {step.tip && (
          <div className="mt-1.5 text-[11px] text-amber-600 bg-amber-50 rounded-lg px-2.5 py-1.5 inline-flex items-start gap-1.5">
            <span className="flex-shrink-0 mt-px">💡</span>
            <span>{step.tip}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function StepCard({
  title,
  steps,
  variant = "numbered",
  onStepAction,
}: StepCardProps) {
  if (!steps || steps.length === 0) return null;

  return (
    <div className="bg-gray-50 rounded-[20px] border border-gray-100 overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
      {title && (
        <div className="px-4 py-3 border-b border-gray-100">
          <h2 className="text-[15px] font-semibold text-neutral-900">{title}</h2>
        </div>
      )}
      <div className="p-4">
        {steps.map((step, i) =>
          variant === "timeline" ? (
            <StepTimeline
              key={step.id}
              step={step}
              index={i}
              total={steps.length}
              onAction={onStepAction}
            />
          ) : (
            <StepNumbered
              key={step.id}
              step={step}
              index={i}
              total={steps.length}
              onAction={onStepAction}
            />
          ),
        )}
      </div>
    </div>
  );
}
