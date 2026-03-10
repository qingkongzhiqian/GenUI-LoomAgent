"use client";

import { motion } from "motion/react";
import { Plus, Trash2 } from "lucide-react";
import type { ThreadSummary } from "@/types/chat";
import { useT } from "@/i18n";
import styles from "../page.module.css";

interface HistoryDrawerProps {
  threads: ThreadSummary[];
  onLoadThread: (id: string) => void;
  onNewChat: () => void;
  onClose: () => void;
}

export function HistoryDrawer({
  threads,
  onLoadThread,
  onNewChat,
  onClose,
}: HistoryDrawerProps) {
  const t = useT();
  return (
    <>
      <motion.div
        className={styles.drawerBackdrop}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
      />
      <motion.div
        className={styles.drawer}
        initial={{ x: "-100%" }}
        animate={{ x: 0 }}
        exit={{ x: "-100%" }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        <div className={styles.drawerHeader}>
          <span className={styles.drawerTitle}>{t.chat.history}</span>
          <button
            className={styles.drawerNewChat}
            onClick={() => { onNewChat(); onClose(); }}
            title={t.chat.newChat}
          >
            <Plus size={18} />
          </button>
        </div>

        <div className={styles.drawerList}>
          {threads.map((thread) => (
            <button
              key={thread.id}
              className={styles.drawerItem}
              onClick={() => { onLoadThread(thread.id); onClose(); }}
            >
              <div className={styles.drawerItemContent}>
                <span className={styles.drawerItemTitle}>{thread.title}</span>
                <span className={styles.drawerItemPreview}>{thread.preview}</span>
              </div>
              <span className={styles.drawerItemTime}>{thread.time}</span>
            </button>
          ))}
        </div>

        <div className={styles.drawerFooter}>
          <button
            className={styles.drawerClearBtn}
            onClick={() => { onNewChat(); onClose(); }}
          >
            <Trash2 size={14} />
            <span>{t.chat.startNewChat}</span>
          </button>
        </div>
      </motion.div>
    </>
  );
}
