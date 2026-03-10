"use client";

import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import type { ServiceInfo } from "@/lib/api-client";
import { Send, Square, Layers, Sparkles, Check } from "lucide-react";
import { useT } from "@/i18n";
import styles from "../page.module.css";

interface ChatInputProps {
  input: string;
  isLoading: boolean;
  mcpServices: ServiceInfo[];
  selectedServices: string[];
  inline?: boolean;
  onInputChange: (value: string) => void;
  onSubmit: (text?: string) => void;
  onStop: () => void;
  onToggleService: (id: string) => void;
  onSetAutoMode: () => void;
}

export function ChatInput({
  input,
  isLoading,
  mcpServices,
  selectedServices,
  inline,
  onInputChange,
  onSubmit,
  onStop,
  onToggleService,
}: ChatInputProps) {
  const t = useT();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const servicePickerRef = useRef<HTMLDivElement>(null);
  const [servicePickerOpen, setServicePickerOpen] = useState(false);

  const isAutoMode = selectedServices.length === 0;

  useEffect(() => {
    if (!servicePickerOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (servicePickerRef.current && !servicePickerRef.current.contains(e.target as Node)) {
        setServicePickerOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [servicePickerOpen]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSubmit();
    }
  };

  const autoResize = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 120) + "px";
  };

  const inlineReset: React.CSSProperties = {
    position: "static",
    padding: 0,
    border: "none",
    background: "transparent",
    backdropFilter: "none",
    WebkitBackdropFilter: "none",
    width: "100%",
    borderTop: "none",
    zIndex: "auto",
  };

  return (
    <div className={styles.inputArea} style={inline ? inlineReset : undefined}>
      {!isAutoMode && (
        <div className={styles.serviceTagsBar}>
          {selectedServices.map((sid) => {
            const svc = mcpServices.find((s) => s.id === sid);
            return (
              <span key={sid} className={styles.serviceTag}>
                {svc?.name || sid}
                <button className={styles.serviceTagRemove} onClick={() => onToggleService(sid)}>
                  &times;
                </button>
              </span>
            );
          })}
        </div>
      )}

      <div className={styles.inputShell} style={inline ? { width: "100%", maxWidth: "100%" } : undefined}>
        <div className={styles.servicePickerWrap} ref={servicePickerRef}>
          <button
            className={`${styles.servicePickerBtn} ${!isAutoMode ? styles.servicePickerBtnActive : ""}`}
            onClick={() => setServicePickerOpen((o) => !o)}
            title={isAutoMode ? t.chat.autoMode : t.chat.selectedServices(selectedServices.length)}
          >
            {isAutoMode ? <Sparkles size={18} /> : <Layers size={18} />}
          </button>

          <AnimatePresence>
            {servicePickerOpen && (
              <motion.div
                className={styles.servicePicker}
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.18 }}
              >
                <div className={styles.servicePickerHeader}>
                  <span className={styles.servicePickerTitle}>{t.chat.externalServices}</span>
                </div>

                <div className={styles.servicePickerList}>
                  {mcpServices.map((svc) => {
                    const active = selectedServices.includes(svc.id);
                    return (
                      <button
                        key={svc.id}
                        className={`${styles.servicePickerItem} ${active ? styles.servicePickerItemActive : ""}`}
                        onClick={() => onToggleService(svc.id)}
                      >
                        <div className={styles.servicePickerItemCheck}>
                          {active && <Check size={12} />}
                        </div>
                        <div className={styles.servicePickerItemInfo}>
                          <span className={styles.servicePickerItemName}>{svc.name}</span>
                          <span className={styles.servicePickerItemDesc}>{svc.description}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {mcpServices.length === 0 && (
                  <div className={styles.servicePickerEmpty}>
                    {t.error.noServicesAvailable}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onInput={autoResize}
          placeholder={isAutoMode ? t.chat.askAnything : t.chat.queryWithServices(selectedServices.length)}
          disabled={isLoading}
          rows={1}
          className={styles.textarea}
        />
        {isLoading ? (
          <button onClick={onStop} className={`${styles.sendButton} ${styles.stopButton}`} title={t.chat.stopGenerating}>
            <Square size={16} fill="currentColor" />
          </button>
        ) : (
          <button onClick={() => onSubmit()} disabled={!input.trim()} className={styles.sendButton}>
            <Send className={styles.sendIcon} />
          </button>
        )}
      </div>
    </div>
  );
}
