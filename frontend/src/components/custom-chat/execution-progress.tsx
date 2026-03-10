"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { PlanStepRecord } from "@/lib/api-client";
import { useT } from "@/i18n";

interface ExecutionProgressProps {
  steps: PlanStepRecord[];
  activeStepId?: number;
}

const statusIcon = (status?: string) => {
  switch (status) {
    case "done":
      return (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-orange-100 text-orange-500 text-xs"
        >
          ✓
        </motion.span>
      );
    case "running":
      return (
        <span className="inline-flex items-center justify-center w-5 h-5">
          <motion.span
            className="block w-2.5 h-2.5 rounded-full bg-orange-400"
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ repeat: Infinity, duration: 1 }}
          />
        </span>
      );
    case "error":
      return (
        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-red-100 text-red-500 text-xs">
          ✕
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full border border-gray-200 text-gray-300 text-xs">
          ○
        </span>
      );
  }
};

export const ExecutionProgress = React.memo(function ExecutionProgress({
  steps,
  activeStepId,
}: ExecutionProgressProps) {
  const t = useT();
  const visibleSteps = steps.filter((s) => s.action !== "synthesize");
  if (visibleSteps.length <= 1) return null;

  const actionLabel = (action: string, serviceId?: string) => {
    if (action === "chat") return t.chat.aiThinking;
    if (action === "synthesize") return t.chat.synthesizing;
    return serviceId || t.chat.queryService;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-gray-100 bg-white/80 backdrop-blur-sm px-4 py-3 mb-3 shadow-sm"
    >
      <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-2.5">
        <span className="text-sm">🔍</span>
        <span>{t.chat.plannedSteps(visibleSteps.length)}</span>
      </div>
      <div className="space-y-1.5">
        <AnimatePresence>
          {visibleSteps.map((step) => (
            <motion.div
              key={step.step_id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: step.step_id * 0.05 }}
              className={`flex items-center gap-2.5 text-sm py-1 ${
                step.step_id === activeStepId
                  ? "text-gray-800"
                  : step.status === "done"
                    ? "text-gray-500"
                    : "text-gray-400"
              }`}
            >
              {statusIcon(step.status)}
              <span className="flex-1 truncate">
                {step.reason || actionLabel(step.action, step.service_id)}
              </span>
              {step.status === "running" && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0.3, 0.7, 0.3] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="text-xs text-orange-400"
                >
                  {t.chat.processing}
                </motion.span>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
});
