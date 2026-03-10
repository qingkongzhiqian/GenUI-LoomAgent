"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ComponentActionProvider } from "@/components/custom-chat/component-renderer";
import { Plus, Settings, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useT } from "@/i18n";

import type { ChatLayoutProps } from "../types";
import { MessageBubble } from "./message-bubble";
import { ChatInput } from "./chat-input";
import { EmptyState } from "./empty-state";
import { DesktopSettingsModal } from "./desktop-settings-modal";
import styles from "./desktop-chat-layout.module.css";

export function DesktopChatLayout(props: ChatLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const t = useT();

  const {
    messages, isLoading, error, backendOk, input,
    mcpServices, selectedServices, threads,
    onInputChange, onSubmit, onStop, onToggleService, onSetAutoMode,
    onComponentAction, onLoadThread, onClearMessages, onRetryLast,
    onActionChip, messagesEndRef,
  } = props;

  return (
    <div className={styles.layout}>
      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? "" : styles.sidebarCollapsed}`}>
        <div className={styles.sidebarHeader}>
          {sidebarOpen && <span className={styles.sidebarLogo}>Loom</span>}
          <button
            className={styles.sidebarToggle}
            onClick={() => setSidebarOpen((v) => !v)}
            title={sidebarOpen ? t.chat.collapseSidebar : t.chat.expandSidebar}
          >
            {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
          </button>
        </div>

        {sidebarOpen && (
          <>
            <div className={styles.sidebarActions}>
              <button className={styles.sidebarNewChat} onClick={onClearMessages} title={t.chat.newChat}>
                <Plus size={16} />
                <span>{t.chat.newChat}</span>
              </button>
            </div>

            <div className={styles.sidebarList}>
              {threads.map((thread) => (
                <button
                  key={thread.id}
                  className={styles.sidebarItem}
                  onClick={() => onLoadThread(thread.id)}
                >
                  <div className={styles.sidebarItemContent}>
                    <span className={styles.sidebarItemTitle}>{thread.title}</span>
                    <span className={styles.sidebarItemPreview}>{thread.preview}</span>
                  </div>
                  <span className={styles.sidebarItemTime}>{thread.time}</span>
                </button>
              ))}
            </div>

            <div className={styles.sidebarFooter}>
              <button className={styles.sidebarProfileLink} onClick={() => setSettingsOpen(true)}>
                <Settings size={16} />
                <span>{t.common.settings}</span>
              </button>
            </div>
          </>
        )}
      </aside>

      {/* Main Chat Area */}
      <div className={styles.main}>
        <ComponentActionProvider onAction={onComponentAction}>
          <div className={styles.messages}>
            {messages.length === 0 ? (
              <div className={styles.emptyWrap}>
                <EmptyState onSubmit={onSubmit} />
              </div>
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

        <div className={styles.inputWrap}>
          <div className={styles.inputInner}>
            <ChatInput
              input={input}
              isLoading={isLoading}
              mcpServices={mcpServices}
              selectedServices={selectedServices}
              inline
              onInputChange={onInputChange}
              onSubmit={onSubmit}
              onStop={onStop}
              onToggleService={onToggleService}
              onSetAutoMode={onSetAutoMode}
            />
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      <AnimatePresence>
        {settingsOpen && (
          <DesktopSettingsModal onClose={() => setSettingsOpen(false)} />
        )}
      </AnimatePresence>

      {/* Alerts */}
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
