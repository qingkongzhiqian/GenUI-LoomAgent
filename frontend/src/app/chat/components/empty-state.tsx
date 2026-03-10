"use client";

import { motion } from "motion/react";
import { useT } from "@/i18n";
import { WaveAnimation } from "./wave-animation";
import styles from "../page.module.css";

interface EmptyStateProps {
  onSubmit: (text: string) => void;
}

export function EmptyState({ onSubmit }: EmptyStateProps) {
  const t = useT();
  const suggestions = t.suggestions;
  return (
    <motion.div
      className={styles.hero}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <WaveAnimation />

      <p className={styles.heroText}>{t.chat.greeting}</p>

      <div className={styles.pillCloud}>
        {suggestions.map((s, i) => (
          <motion.button
            key={i}
            className={styles.pill}
            onClick={() => onSubmit(s.label)}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.08, duration: 0.3 }}
          >
            <span className={styles.pillDot} style={{ backgroundColor: s.dot }} />
            <span className={styles.pillLabel}>{s.label}</span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
