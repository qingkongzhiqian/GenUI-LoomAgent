"use client";

import { useState, useCallback, useMemo } from "react";
import { motion } from "motion/react";
import { X, Check, Globe, ChevronRight } from "lucide-react";
import { useLanguage, type Locale } from "@/i18n";
import { useAuth } from "@/contexts/auth-context";
import styles from "./desktop-settings-modal.module.css";

interface SettingsModalProps {
  onClose: () => void;
}

interface PersonaData {
  id: string;
  title: string;
  description: string;
  tags: string[];
  is_active: boolean;
}

function PersonaEditPanel({
  persona,
  onSave,
  onCancel,
}: {
  persona: PersonaData;
  onSave: (edited: PersonaData) => void;
  onCancel: () => void;
}) {
  const { t } = useLanguage();
  const [description, setDescription] = useState(persona.description);
  const [tags, setTags] = useState(persona.tags);
  const [newTag, setNewTag] = useState("");
  const [saved, setSaved] = useState(false);

  const addTag = () => {
    const tag = newTag.trim();
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
      setNewTag("");
    }
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleSave = () => {
    onSave({ ...persona, description, tags, is_active: true });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div>
      {saved && (
        <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 12, padding: "10px 16px", marginBottom: 16, display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#16a34a" }}>
          <Check size={16} /> {t.profile.saveSuccess}
        </div>
      )}

      <div className={styles.section}>
        <div className={styles.sectionTitle}>{t.profile.personaDescription}</div>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={t.profile.personaDescPlaceholder}
          style={{ width: "100%", minHeight: 100, padding: 12, borderRadius: 12, border: "1px solid #e5e5e5", fontSize: 13, lineHeight: 1.7, outline: "none", resize: "vertical", boxSizing: "border-box", fontFamily: "inherit" }}
          onFocus={(e) => (e.currentTarget.style.borderColor = "#f97316")}
          onBlur={(e) => (e.currentTarget.style.borderColor = "#e5e5e5")}
        />
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>{t.profile.styleTags}</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
          {tags.map((tag) => (
            <span key={tag} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "4px 10px", borderRadius: 999, background: "#fff7ed", border: "1px solid #fed7aa", fontSize: 12, color: "#ea580c" }}>
              {tag}
              <button onClick={() => removeTag(tag)} style={{ width: 14, height: 14, borderRadius: 999, border: "none", background: "#fdba74", color: "#fff", fontSize: 10, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 0, lineHeight: 1 }}>×</button>
            </span>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            placeholder={t.profile.addTagPlaceholder}
            style={{ flex: 1, padding: "7px 12px", borderRadius: 10, border: "1px solid #e5e5e5", fontSize: 13, outline: "none" }}
            onFocus={(e) => (e.currentTarget.style.borderColor = "#f97316")}
            onBlur={(e) => (e.currentTarget.style.borderColor = "#e5e5e5")}
            onKeyDown={(e) => { if (e.key === "Enter") addTag(); }}
          />
          <button onClick={addTag} style={{ padding: "7px 14px", borderRadius: 10, border: "none", background: "#f5f5f5", fontSize: 13, cursor: "pointer", color: "#525252" }}>
            {t.common.add}
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
        <button onClick={onCancel} style={{ flex: 1, padding: 10, borderRadius: 12, border: "1px solid #e5e5e5", background: "#fff", fontSize: 13, cursor: "pointer", color: "#525252" }}>
          {t.common.cancel}
        </button>
        <button onClick={handleSave} style={{ flex: 1, padding: 10, borderRadius: 12, border: "none", background: "linear-gradient(135deg, #f97316, #ea580c)", color: "#fff", fontSize: 13, fontWeight: 500, cursor: "pointer", boxShadow: "0 2px 8px rgba(249,115,22,0.25)" }}>
          {t.common.save}
        </button>
      </div>
    </div>
  );
}

export function DesktopSettingsModal({ onClose }: SettingsModalProps) {
  const { locale, setLocale, t } = useLanguage();
  const { user } = useAuth();

  const defaultPersonas: PersonaData[] = useMemo(() => [
    { id: "persona-1", title: t.personas.efficiency.title, description: t.personas.efficiency.description, tags: [...t.personas.efficiency.tags], is_active: true },
    { id: "persona-2", title: t.personas.creative.title, description: t.personas.creative.description, tags: [...t.personas.creative.tags], is_active: false },
    { id: "persona-3", title: t.personas.learning.title, description: t.personas.learning.description, tags: [...t.personas.learning.tags], is_active: false },
  ], [t]);

  const [personaCards, setPersonaCards] = useState<PersonaData[]>(() =>
    user?.personas || defaultPersonas
  );
  const [activePersona, setActivePersona] = useState(() => {
    const cards = user?.personas || defaultPersonas;
    const idx = cards.findIndex((p) => p.is_active);
    return idx >= 0 ? idx : 0;
  });
  const [editingPersona, setEditingPersona] = useState<PersonaData | null>(null);
  const [showLanguage, setShowLanguage] = useState(false);

  const switchPersona = useCallback((index: number) => {
    if (index === activePersona) return;
    setActivePersona(index);
    setPersonaCards((prev) => prev.map((p, i) => ({ ...p, is_active: i === index })));
  }, [activePersona]);

  const savePersonaEdit = useCallback((edited: PersonaData) => {
    setPersonaCards((prev) => prev.map((p) => p.id === edited.id ? edited : p));
    setEditingPersona(null);
  }, []);

  const langs: { id: Locale; label: string }[] = [
    { id: "zh-CN", label: t.languages["zh-CN"] },
    { id: "en", label: t.languages["en"] },
  ];

  const panelTitle = editingPersona
    ? `${t.profile.editPersona} · ${editingPersona.title}`
    : showLanguage
      ? t.profile.language
      : t.profile.title;

  return (
    <motion.div
      className={styles.backdrop}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      <motion.div
        className={styles.modal}
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        style={{ width: "min(520px, 90vw)", height: "auto", maxHeight: "min(600px, 85vh)", flexDirection: "column" }}
      >
        {/* Header */}
        <div className={styles.panelHeader}>
          {(editingPersona || showLanguage) ? (
            <button
              onClick={() => { setEditingPersona(null); setShowLanguage(false); }}
              style={{ display: "flex", alignItems: "center", gap: 8, border: "none", background: "none", cursor: "pointer", padding: 0 }}
            >
              <ChevronRight size={16} color="#a3a3a3" style={{ transform: "rotate(180deg)" }} />
              <span className={styles.panelTitle}>{panelTitle}</span>
            </button>
          ) : (
            <span className={styles.panelTitle}>{panelTitle}</span>
          )}
          <button className={styles.panelClose} onClick={onClose} title={t.common.close}>
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className={styles.panelBody}>
          {editingPersona ? (
            <PersonaEditPanel
              persona={editingPersona}
              onSave={savePersonaEdit}
              onCancel={() => setEditingPersona(null)}
            />
          ) : showLanguage ? (
            <div className={styles.section}>
              <div className={styles.sectionTitle}>{t.settings.selectLanguage}</div>
              <div className={styles.card}>
                {langs.map((l, i) => (
                  <div key={l.id} className={styles.row} style={i === langs.length - 1 ? { borderBottom: "none" } : undefined}>
                    <div style={{ flex: 1 }}>
                      <div className={styles.rowLabel}>{l.label}</div>
                    </div>
                    {locale === l.id ? (
                      <div style={{ width: 18, height: 18, borderRadius: 999, background: "#f97316", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      </div>
                    ) : (
                      <button onClick={() => setLocale(l.id)} style={{ width: 18, height: 18, borderRadius: 999, border: "2px solid #d4d4d4", background: "transparent", cursor: "pointer", padding: 0 }} />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Persona Cards */}
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
                {personaCards.map((card, i) => {
                  const isActive = i === activePersona;
                  return (
                    <div
                      key={card.id}
                      onClick={() => switchPersona(i)}
                      style={{
                        background: isActive ? "#ffffff" : "#f9fafb",
                        border: isActive ? "1px solid #f97316" : "1px solid #f0f0f0",
                        borderRadius: 16,
                        padding: "16px 18px",
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                        position: "relative",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: isActive ? 10 : 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{ width: 3, height: 14, borderRadius: 2, background: isActive ? "linear-gradient(to bottom, #f97316, #ea580c)" : "#d4d4d4" }} />
                          <span style={{ fontSize: 13, fontWeight: 500, color: isActive ? "#171717" : "#a3a3a3" }}>{card.title}</span>
                          {isActive && (
                            <span style={{ fontSize: 10, fontWeight: 500, color: "#f97316", background: "#fff7ed", padding: "2px 8px", borderRadius: 999 }}>
                              {t.profile.current}
                            </span>
                          )}
                        </div>
                        {isActive && (
                          <button
                            onClick={(e) => { e.stopPropagation(); setEditingPersona(card); }}
                            style={{ padding: "4px 14px", borderRadius: 999, border: "none", background: "linear-gradient(135deg, #f97316, #ea580c)", color: "#fff", fontSize: 11, cursor: "pointer", boxShadow: "0 2px 6px rgba(249,115,22,0.2)" }}
                          >
                            {t.common.edit}
                          </button>
                        )}
                      </div>
                      {isActive && (
                        <>
                          <p style={{ fontSize: 12, color: "#525252", lineHeight: 1.6, marginBottom: 10 }}>{card.description}</p>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                            {card.tags.map((tag) => (
                              <span key={tag} style={{ padding: "3px 10px", borderRadius: 999, background: "#f9fafb", border: "1px solid #ebebeb", fontSize: 11, color: "#525252" }}>
                                {tag}
                              </span>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Language Menu */}
              <div className={styles.card}>
                <button
                  onClick={() => setShowLanguage(true)}
                  style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", border: "none", background: "transparent", cursor: "pointer", textAlign: "left" }}
                >
                  <div style={{ width: 30, height: 30, borderRadius: 8, background: "#f0fdfa", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Globe size={14} color="#14b8a6" />
                  </div>
                  <span style={{ flex: 1, fontSize: 13, color: "#171717" }}>{t.profile.language}</span>
                  <ChevronRight size={16} color="#c7c7cc" />
                </button>
              </div>

              <div className={styles.version}>LoomAgent v1.0.0</div>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
