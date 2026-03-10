"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ComponentActionProvider } from "@/components/custom-chat/component-renderer";
import { User, MessageSquare } from "lucide-react";
import { useT } from "@/i18n";

import type { ChatLayoutProps } from "../types";
import { MessageBubble } from "./message-bubble";
import { HistoryDrawer } from "./history-drawer";
import { ChatInput } from "./chat-input";
import { EmptyState } from "./empty-state";
import styles from "../page.module.css";

export function MobileChatLayout(props: ChatLayoutProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const t = useT();

  const {
    messages, isLoading, error, backendOk, input,
    mcpServices, selectedServices, threads,
    onInputChange, onSubmit, onStop, onToggleService, onSetAutoMode,
    onComponentAction, onLoadThread, onClearMessages, onRetryLast,
    onActionChip, messagesEndRef,
  } = props;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className={styles.historyButton} onClick={() => setDrawerOpen(true)} title={t.chat.history}>
          <MessageSquare size={18} />
        </button>
        <div className={styles.headerCenter}>
          <h2 className={styles.headerTitle}>Loom</h2>
          <div className={styles.headerStatus}>
            <div className={styles.statusDot} />
            <span className={styles.statusText}>Online</span>
          </div>
        </div>
        <Link href="/profile" className={styles.moreButton}>
          <User size={20} />
        </Link>
      </div>

      <AnimatePresence>
        {drawerOpen && (
          <HistoryDrawer
            threads={threads}
            onLoadThread={onLoadThread}
            onNewChat={onClearMessages}
            onClose={() => setDrawerOpen(false)}
          />
        )}
      </AnimatePresence>

      <ComponentActionProvider onAction={onComponentAction}>
        <div className={styles.content}>
          {messages.length === 0 ? (
            <EmptyState onSubmit={onSubmit} />
          ) : (
            <div className={styles.messageList}>
              <AnimatePresence mode="popLayout">
                {messages.map((m, i) => (
                  <MessageBubble
                    key={m.id}
                    message={m}
                    index={i}
                    isLast={i === messages.length - 1}
                    onRetry={i === messages.length - 1 ? onRetryLast : undefined}
                    onActionChip={onActionChip}
                  />
                ))}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </ComponentActionProvider>

      <div className={styles.inputSpacer} />

      <ChatInput
        input={input}
        isLoading={isLoading}
        mcpServices={mcpServices}
        selectedServices={selectedServices}
        onInputChange={onInputChange}
        onSubmit={onSubmit}
        onStop={onStop}
        onToggleService={onToggleService}
        onSetAutoMode={onSetAutoMode}
      />

      <AnimatePresence>
        {backendOk === false && (
          <motion.div className={styles.alert} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            ⚠️ {t.error.cannotConnectBackend}
          </motion.div>
        )}
        {error && (
          <motion.div className={`${styles.alert} ${styles.alertError}`} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            ❌ {error}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
