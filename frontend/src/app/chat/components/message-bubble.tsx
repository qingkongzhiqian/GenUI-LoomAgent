"use client";

import { useState, useCallback, memo } from "react";
import { motion, AnimatePresence } from "motion/react";
import type { ChatMessage } from "@/hooks/use-custom-chat";
import {
  ComponentRenderer,
  ComponentSkeleton,
} from "@/components/custom-chat/component-renderer";
import { isSingleComponent } from "@/lib/api-client";
import ReactMarkdown from "react-markdown";
import {
  Copy,
  CheckCheck,
  RotateCcw,
  Search,
  Brain,
  Sparkles,
  Loader2,
  ExternalLink,
  Globe,
} from "lucide-react";
import type { SourceItem } from "@/hooks/use-custom-chat";
import { TypeWriter } from "./typewriter";
import { ExecutionProgress } from "@/components/custom-chat/execution-progress";
import { ClarifyCard } from "@/components/custom-chat/clarify-card";
import styles from "../page.module.css";
import { useT } from "@/i18n";

const STEP_I18N_MAP: Record<string, "stepPlanner" | "stepExecutor"> = {
  planner: "stepPlanner",
  executor: "stepExecutor",
};

function AgentStatusIndicator({ phase }: { phase?: string }) {
  const t = useT();
  const key = phase && STEP_I18N_MAP[phase];
  const text = (key ? t.chat[key] : phase) || t.chat.thinking;

  const searchKeywords = ["搜索", "search", "查询", "查找", "检索", "获取"];
  const thinkKeywords = ["分析", "思考", "analyz", "think"];
  const planKeywords = ["整理", "规划", "合并", "综合", "synthesiz", "combin", "比较", "compar"];

  const isSearch = searchKeywords.some((k) => text.toLowerCase().includes(k));
  const isThink = thinkKeywords.some((k) => text.toLowerCase().includes(k));
  const isPlan = planKeywords.some((k) => text.toLowerCase().includes(k));

  const icon = isSearch ? (
    <Search size={14} className={styles.statusIcon} />
  ) : isThink ? (
    <Brain size={14} className={styles.statusIcon} />
  ) : isPlan ? (
    <Sparkles size={14} className={styles.statusIcon} />
  ) : (
    <Loader2 size={14} className={styles.statusIconSpin} />
  );

  return (
    <div className={styles.agentStatus}>
      {icon}
      <AnimatePresence mode="wait">
        <motion.span
          key={text}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
          className={styles.agentStatusText}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

function extractTextContent(content: string): string {
  if (!content) return "";
  const jsonStart = content.indexOf("```json");
  if (jsonStart > 0) {
    return content.substring(0, jsonStart).trim();
  }
  return content;
}

const MOOD_FLOW_CLASS: Record<string, string> = {
  enthusiastic: styles.moodEnthusiastic,
  analytical: styles.moodAnalytical,
  caring: styles.moodCaring,
  playful: styles.moodPlayful,
  neutral: styles.moodNeutral,
};

function getMoodFlowClass(mood?: string): string {
  return MOOD_FLOW_CLASS[mood || "neutral"] || styles.moodNeutral;
}

function getMoodChipClass(): string {
  return styles.actionChipMood || "";
}

function getMoodAnimation(mood: string) {
  switch (mood) {
    case "enthusiastic":
      return {
        initial: { opacity: 0, scale: 0.96 },
        animate: { opacity: 1, scale: 1 },
        transition: { type: "spring" as const, stiffness: 300, damping: 24, delay: 0.15 },
      };
    case "playful":
      return {
        initial: { opacity: 0, y: 16, rotate: -1 },
        animate: { opacity: 1, y: 0, rotate: 0 },
        transition: { type: "spring" as const, stiffness: 200, damping: 20, delay: 0.1 },
      };
    case "caring":
      return {
        initial: { opacity: 0, scale: 0.98 },
        animate: { opacity: 1, scale: 1 },
        transition: { duration: 0.6, ease: [0.25, 0.1, 0.25, 1.0] as const, delay: 0.18 },
      };
    case "analytical":
      return {
        initial: { opacity: 0, x: -8 },
        animate: { opacity: 1, x: 0 },
        transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] as const, delay: 0.12 },
      };
    default:
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        transition: { duration: 0.4, delay: 0.12 },
      };
  }
}

function ComponentZone({ message }: { message: ChatMessage }) {
  if (message.componentPreview && !message.component) {
    return (
      <div className={styles.narrativeComponentWrap}>
        <ComponentSkeleton
          name={message.componentPreview.name}
          count={message.componentPreview.count}
        />
      </div>
    );
  }

  if (message.components && message.components.length > 0) {
    return (
      <div className={styles.narrativeComponentWrap}>
        <ComponentRenderer dataList={message.components} />
      </div>
    );
  }

  if (message.component) {
    return (
      <div className={styles.narrativeComponentWrap}>
        {isSingleComponent(message.component) ? (
          <ComponentRenderer
            name={message.component.name}
            props={message.component.props}
          />
        ) : (
          <ComponentRenderer data={message.component} />
        )}
      </div>
    );
  }

  return null;
}

function SourcesList({ sources }: { sources: SourceItem[] }) {
  const [expanded, setExpanded] = useState(false);
  const t = useT();

  return (
    <motion.div
      className={styles.sourcesList}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.3 }}
    >
      <button
        className={styles.sourcesToggle}
        onClick={() => setExpanded(!expanded)}
      >
        <Globe size={12} style={{ marginRight: 4 }} />
        {expanded ? t.chat.sourcesCollapse : t.chat.sourcesExpand(sources.length)}
      </button>
      {expanded && (
        <div className={styles.sourcesItems}>
          {sources.map((s, i) => (
            <a
              key={i}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.sourceItem}
              title={s.title}
          >
            <span className={styles.sourceIndex}>{i + 1}</span>
            {s.icon ? (
              <img src={s.icon} alt="" className={styles.sourceIcon} onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
            ) : (
              <Globe size={12} className={styles.sourceIconFallback} />
            )}
            <span className={styles.sourceTitle}>{s.title || s.siteName || s.url}</span>
            <ExternalLink size={10} className={styles.sourceLinkIcon} />
          </a>
          ))}
        </div>
      )}
    </motion.div>
  );
}

function getFirstSentence(text: string): string {
  if (!text) return "";
  const trimmed = text.trim();
  const match = trimmed.match(/^(.+?[。！？.!?\n])/);
  if (match) return match[1].trim();
  return trimmed.length > 60 ? trimmed.slice(0, 60) + "…" : trimmed;
}

export const MessageBubble = memo(function MessageBubble({
  message,
  index,
  isLast,
  onRetry,
  onActionChip,
}: {
  message: ChatMessage;
  index: number;
  isLast: boolean;
  onRetry?: () => void;
  onActionChip?: (query: string) => void;
}) {
  const t = useT();
  const isUser = message.role === "user";
  const textContent = extractTextContent(message.content);
  const [copied, setCopied] = useState(false);
  const [shouldAnimate] = useState(() => isLast);
  const narrative = message.narrative;

  const hasComponent =
    !!message.component ||
    (message.components && message.components.length > 0);

  const hasExecutionPlan =
    !isUser &&
    message.executionPlan &&
    message.executionPlan.length > 1;

  const hasClarify = !isUser && !!message.clarifyQuestion;
  const hasSources = !isUser && !message.isStreaming && message.sources && message.sources.length > 0;

  const hasNarrative =
    !isUser &&
    !message.isStreaming &&
    narrative &&
    (narrative.opener || narrative.mood || (narrative.next_actions && narrative.next_actions.length > 0));

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard not available */ }
  }, [message.content]);

  if (isUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: Math.min(index * 0.05, 0.3), duration: 0.35 }}
        className={`${styles.messageRow} ${styles.messageRowUser}`}
      >
        <div className={styles.bubbleWrap}>
          <div className={`${styles.bubble} ${styles.bubbleUser}`}>
            {message.isAction ? (
              <div className={styles.bubbleText}>
                <span className="opacity-70 text-xs">🔗 </span>
                {message.actionLabel || message.content}
              </div>
            ) : (
              <div className={styles.bubbleText}>{message.content}</div>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  /* ---- Bot: Narrative Flow ---- */
  if (hasNarrative) {
    const mood = narrative.mood || "neutral";
    const openerText = narrative.opener || "";
    const insightText = narrative.insight || "";
    const actions = narrative.next_actions || [];
    const showOpener = !!openerText;
    const showMarkdown = !showOpener && !hasComponent && textContent.trim();

    const componentAnim = getMoodAnimation(mood);

    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: Math.min(index * 0.05, 0.3), duration: 0.35 }}
        className={`${styles.messageRow} ${styles.messageRowBot}`}
      >
        <div className={styles.bubbleWrap}>
          <div className={`${styles.narrativeFlow} ${getMoodFlowClass(mood)}`}>
            <div className={styles.narrativeContent}>
              {hasExecutionPlan && (
                <ExecutionProgress
                  steps={message.executionPlan!}
                  activeStepId={message.activeStepId}
                />
              )}

              {hasClarify && (
                <ClarifyCard question={message.clarifyQuestion!} />
              )}

              {!hasClarify && showOpener && (
                <motion.div
                  className={styles.opener}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, delay: 0.08 }}
                >
                  {shouldAnimate ? (
                    <TypeWriter text={openerText} speed={25} />
                  ) : (
                    openerText
                  )}
                </motion.div>
              )}

              {hasComponent && (
                <motion.div {...componentAnim}>
                  <ComponentZone message={message} />
                </motion.div>
              )}

              {insightText && (
                <motion.div
                  className={`${styles.insight} ${mood === "analytical" ? styles.insightAnalytical : ""} ${mood === "caring" ? styles.insightCaring : ""}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.25 }}
                >
                  {insightText}
                </motion.div>
              )}

              {showMarkdown && (
                <div className={styles.markdown}>
                  <ReactMarkdown>{textContent}</ReactMarkdown>
                </div>
              )}

              {actions.length > 0 && (
                <motion.div
                  className={styles.actionChips}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.35 }}
                >
                  <span className={styles.actionChipsLabel}>{t.chat.suggestionsLabel}</span>
                  {actions.map((action, i) => (
                    <button
                      key={i}
                      className={`${styles.actionChip} ${getMoodChipClass()}`}
                      onClick={() => onActionChip?.(action.query)}
                    >
                      <Search className={styles.actionChipIcon} size={15} />
                      <span>{action.query}</span>
                    </button>
                  ))}
                </motion.div>
              )}

              {hasSources && <SourcesList sources={message.sources!} />}
            </div>
          </div>

          {!message.isStreaming && message.content && (
            <div className={styles.messageActions}>
              <button className={styles.messageActionBtn} onClick={handleCopy} title={copied ? t.common.copied : t.common.copy}>
                {copied ? <CheckCheck size={14} /> : <Copy size={14} />}
              </button>
              {isLast && onRetry && (
                <button className={styles.messageActionBtn} onClick={onRetry} title={t.chat.regenerate}>
                  <RotateCcw size={14} />
                </button>
              )}
            </div>
          )}
        </div>
      </motion.div>
    );
  }

  /* ---- Bot: Fallback (no narrative) ---- */
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.3), duration: 0.35 }}
      className={`${styles.messageRow} ${styles.messageRowBot}`}
    >
      <div className={styles.bubbleWrap}>
        {hasExecutionPlan && (
          <ExecutionProgress
            steps={message.executionPlan!}
            activeStepId={message.activeStepId}
          />
        )}

        {hasClarify && (
          <ClarifyCard question={message.clarifyQuestion!} />
        )}

        {!hasClarify && (
          <div className={`${styles.bubble} ${styles.bubbleBot} ${message.isFailed ? styles.bubbleFailed : ""}`}>
            {hasComponent && textContent.trim() ? (
              <div className={styles.bubbleIntro}>{getFirstSentence(textContent)}</div>
            ) : textContent.trim() ? (
              message.isStreaming ? (
                <div className={styles.streamingText}>{textContent}</div>
              ) : (
                <div className={styles.markdown}>
                  <ReactMarkdown>{textContent}</ReactMarkdown>
                </div>
              )
            ) : message.isStreaming && !message.componentPreview ? (
              <AgentStatusIndicator phase={message.agentPhase} />
            ) : null}
            {message.isStreaming && textContent.trim() && <span className={styles.streamingCursor} />}
          </div>
        )}

        <ComponentZone message={message} />

        {hasSources && <SourcesList sources={message.sources!} />}

        {!message.isStreaming && message.content && (
          <div className={styles.messageActions}>
            <button className={styles.messageActionBtn} onClick={handleCopy} title={copied ? t.common.copied : t.common.copy}>
              {copied ? <CheckCheck size={14} /> : <Copy size={14} />}
            </button>
            {isLast && onRetry && (
              <button className={styles.messageActionBtn} onClick={onRetry} title={t.chat.regenerate}>
                <RotateCcw size={14} />
              </button>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
});
