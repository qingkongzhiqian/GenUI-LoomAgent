"use client";

import React from "react";
import { motion } from "framer-motion";
import styles from "./clarify-card.module.css";

interface ClarifyCardProps {
  question: string;
  onReply?: (answer: string) => void;
}

export const ClarifyCard = React.memo(function ClarifyCard({
  question,
}: ClarifyCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={styles.card}
    >
      <p className={styles.question}>{question}</p>
    </motion.div>
  );
});
