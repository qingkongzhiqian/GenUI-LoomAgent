"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useLanguage, type Locale } from "@/i18n";
import { useAuth } from "@/contexts/auth-context";
import {
  ChevronRight,
  Globe,
  ArrowLeft,
  Check,
} from "lucide-react";
import Link from "next/link";

/* ========= Slide Panel ========= */
function SlidePanel({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  // 阻止滚动穿透
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      {/* 遮罩 */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.3)",
          zIndex: 998,
          opacity: open ? 1 : 0,
          pointerEvents: open ? "auto" : "none",
          transition: "opacity 0.3s ease",
        }}
      />
      {/* 面板 */}
      <div
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          width: "100%",
          maxWidth: 420,
          background: "#ffffff",
          zIndex: 999,
          transform: open ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.35s cubic-bezier(0.32, 0.72, 0, 1)",
          display: "flex",
          flexDirection: "column",
          boxShadow: open ? "-4px 0 24px rgba(0,0,0,0.08)" : "none",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "16px 20px",
            borderBottom: "1px solid #f0f0f0",
            gap: 12,
            flexShrink: 0,
          }}
        >
          <button
            onClick={onClose}
            style={{
              width: 36,
              height: 36,
              borderRadius: 999,
              border: "none",
              background: "#f5f5f5",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            <ArrowLeft size={18} color="#171717" />
          </button>
          <span style={{ fontSize: 16, fontWeight: 500, color: "#171717" }}>
            {title}
          </span>
        </div>
        {/* Content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px" }}>
          {children}
        </div>
      </div>
    </>
  );
}

/* ========= Section Card ========= */
function SectionCard({
  children,
  title,
}: {
  children: React.ReactNode;
  title?: string;
}) {
  return (
    <div style={{ marginBottom: 16 }}>
      {title && (
        <div
          style={{
            fontSize: 12,
            color: "#a3a3a3",
            fontWeight: 500,
            marginBottom: 8,
            paddingLeft: 4,
            letterSpacing: "0.04em",
          }}
        >
          {title}
        </div>
      )}
      <div
        style={{
          background: "#f9fafb",
          border: "1px solid #f0f0f0",
          borderRadius: 16,
          overflow: "hidden",
        }}
      >
        {children}
      </div>
    </div>
  );
}

/* ========= Language Panel ========= */
function LanguagePanel() {
  const { locale, setLocale, t } = useLanguage();

  const languages: { id: Locale; label: string }[] = [
    { id: "zh-CN", label: t.languages["zh-CN"] },
    { id: "en", label: t.languages["en"] },
  ];

  return (
    <SectionCard title={t.profile.selectLanguage}>
      {languages.map((l, i) => (
        <button
          key={l.id}
          onClick={() => setLocale(l.id)}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "14px 16px",
            border: "none",
            borderBottom:
              i < languages.length - 1 ? "1px solid #f0f0f0" : "none",
            background: locale === l.id ? "#fff7ed" : "transparent",
            cursor: "pointer",
            transition: "background 0.15s ease",
            textAlign: "left",
          }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 400, color: "#171717" }}>
              {l.label}
            </div>
          </div>
          {locale === l.id && (
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: 999,
                background: "#f97316",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Check size={14} color="#fff" />
            </div>
          )}
        </button>
      ))}
    </SectionCard>
  );
}

/* ========= Persona Edit Panel ========= */
function PersonaEditPanel({
  persona,
  onSave,
  onCancel,
}: {
  persona: { id: string; title: string; description: string; tags: string[]; is_active: boolean };
  onSave: (edited: { id: string; title: string; description: string; tags: string[]; is_active: boolean }) => void;
  onCancel: () => void;
}) {
  const { t } = useLanguage();
  const [description, setDescription] = useState(persona.description);
  const [tags, setTags] = useState(persona.tags);
  const [newTag, setNewTag] = useState("");
  const [saved, setSaved] = useState(false);

  const addTag = () => {
    const t = newTag.trim();
    if (t && !tags.includes(t)) {
      setTags([...tags, t]);
      setNewTag("");
    }
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleSave = () => {
    onSave({ ...persona, description, tags });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <>
      {saved && (
        <div
          style={{
            background: "#f0fdf4",
            border: "1px solid #bbf7d0",
            borderRadius: 12,
            padding: "10px 16px",
            marginBottom: 16,
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 13,
            color: "#16a34a",
          }}
        >
          <Check size={16} /> {t.profile.saveSuccess}
        </div>
      )}

      <SectionCard title={t.profile.personaDescription}>
        <div style={{ padding: 16 }}>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t.profile.personaDescPlaceholder}
            style={{
              width: "100%",
              minHeight: 120,
              padding: "12px",
              borderRadius: 12,
              border: "1px solid #d4d4d4",
              fontSize: 14,
              lineHeight: 1.7,
              outline: "none",
              resize: "vertical",
              boxSizing: "border-box",
              fontFamily: "inherit",
            }}
            onFocus={(e) => (e.currentTarget.style.borderColor = "#f97316")}
            onBlur={(e) => (e.currentTarget.style.borderColor = "#d4d4d4")}
          />
        </div>
      </SectionCard>

      <SectionCard title={t.profile.styleTags}>
        <div style={{ padding: 16 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            {tags.map((tag) => (
              <span
                key={tag}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  padding: "5px 12px",
                  borderRadius: 999,
                  background: "#fff7ed",
                  border: "1px solid #fed7aa",
                  fontSize: 12,
                  color: "#ea580c",
                }}
              >
                {tag}
                <button
                  onClick={() => removeTag(tag)}
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 999,
                    border: "none",
                    background: "#fdba74",
                    color: "#fff",
                    fontSize: 10,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 0,
                    lineHeight: 1,
                  }}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              placeholder={t.profile.addTagPlaceholder}
              style={{
                flex: 1,
                padding: "8px 12px",
                borderRadius: 10,
                border: "1px solid #d4d4d4",
                fontSize: 13,
                outline: "none",
              }}
              onFocus={(e) => (e.currentTarget.style.borderColor = "#f97316")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "#d4d4d4")}
              onKeyDown={(e) => {
                if (e.key === "Enter") addTag();
              }}
            />
            <button
              onClick={addTag}
              style={{
                padding: "8px 16px",
                borderRadius: 10,
                border: "none",
                background: "#f5f5f5",
                fontSize: 13,
                cursor: "pointer",
                color: "#525252",
              }}
            >
              {t.common.add}
            </button>
          </div>
        </div>
      </SectionCard>

      <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
        <button
          onClick={onCancel}
          style={{
            flex: 1,
            padding: "12px",
            borderRadius: 12,
            border: "1px solid #e5e5e5",
            background: "#fff",
            fontSize: 14,
            cursor: "pointer",
            color: "#525252",
          }}
        >
          {t.common.cancel}
        </button>
        <button
          onClick={handleSave}
          style={{
            flex: 1,
            padding: "12px",
            borderRadius: 12,
            border: "none",
            background: "linear-gradient(135deg, #f97316, #ea580c)",
            color: "#fff",
            fontSize: 14,
            fontWeight: 500,
            cursor: "pointer",
            boxShadow: "0 2px 8px rgba(249,115,22,0.25)",
          }}
        >
          {t.common.save}
        </button>
      </div>
    </>
  );
}


/* ========= Main ProfilePage ========= */
interface PersonaData {
  id: string;
  title: string;
  description: string;
  tags: string[];
  is_active: boolean;
}

interface ProfilePageProps {
  userPersonas?: PersonaData[];
}

const defaultPersonas: PersonaData[] = [
  {
    id: "persona-1",
    title: "效率达人",
    description: "我是一个注重效率的职场人，喜欢简洁明了的信息展示。",
    tags: ["简洁高效", "主动提醒", "日程规划", "智能分类"],
    is_active: true,
  },
  {
    id: "persona-2",
    title: "创意模式",
    description: "我希望AI能激发我的灵感，用更活泼有趣的方式交流。",
    tags: ["发散思维", "灵感激发", "趣味表达", "多元视角"],
    is_active: false,
  },
  {
    id: "persona-3",
    title: "学习助手",
    description: "我正在学习新知识，希望AI能耐心讲解概念。",
    tags: ["深入浅出", "知识梳理", "练习巩固", "进度追踪"],
    is_active: false,
  },
];

export function ProfilePage({
  userPersonas,
}: ProfilePageProps) {
  const { t } = useLanguage();
  const { updateUser, user } = useAuth();
  const initPersonas = user?.personas?.length ? user.personas : (userPersonas || defaultPersonas);
  const [personaCards, setPersonaCards] = useState(initPersonas);
  const [activePersona, setActivePersona] = useState(() => {
    const idx = initPersonas.findIndex((p) => p.is_active);
    return idx >= 0 ? idx : 0;
  });
  const [editingPersona, setEditingPersona] = useState<PersonaData | null>(null);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const [dragX, setDragX] = useState(0);
  const isDragging = useRef(false);

  const switchPersona = useCallback(
    (index: number) => {
      if (index === activePersona) return;
      setActivePersona(index);
      const updated = personaCards.map((p, i) => ({
        ...p,
        is_active: i === index,
      }));
      setPersonaCards(updated);
      updateUser({ personas: updated });
    },
    [activePersona, personaCards, updateUser],
  );

  const savePersonaEdit = useCallback(
    (edited: PersonaData) => {
      const updated = personaCards.map((p) =>
        p.id === edited.id ? edited : p,
      );
      setPersonaCards(updated);
      setEditingPersona(null);
      updateUser({ personas: updated });
    },
    [personaCards, updateUser],
  );

  // ---- Panel state ----
  const [activePanel, setActivePanel] = useState<string | null>(null);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    isDragging.current = false;
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    const dx = e.touches[0].clientX - touchStartX.current;
    const dy = e.touches[0].clientY - touchStartY.current;
    if (
      !isDragging.current &&
      Math.abs(dx) > 10 &&
      Math.abs(dx) > Math.abs(dy)
    ) {
      isDragging.current = true;
    }
    if (isDragging.current) {
      setDragX(dx);
    }
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (Math.abs(dragX) > 80) {
      if (dragX < 0 && activePersona < personaCards.length - 1) {
        switchPersona(activePersona + 1);
      } else if (dragX > 0 && activePersona > 0) {
        switchPersona(activePersona - 1);
      }
    }
    setDragX(0);
    isDragging.current = false;
  }, [dragX, activePersona, personaCards.length, switchPersona]);

  const menuItems = [
    { icon: Globe, label: t.profile.language, panelId: "language", bg: "#f0fdfa", color: "#14b8a6" },
  ];

  return (
    <div
      style={{
        minHeight: "100dvh",
        background: "#ffffff",
        color: "#171717",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
        maxWidth: 640,
        margin: "0 auto",
      }}
    >
      {/* ===== Header ===== */}
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px 24px",
          background: "#f9fafb",
          borderBottom: "1px solid #f5f5f5",
        }}
      >
        <Link
          href="/chat"
          style={{
            position: "absolute",
            left: 24,
            top: "50%",
            transform: "translateY(-50%)",
            width: 40,
            height: 40,
            borderRadius: 999,
            background: "linear-gradient(135deg, #f97316, #ea580c)",
            color: "#ffffff",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 16px rgba(249,115,22,0.25)",
            zIndex: 10,
          }}
        >
          <ArrowLeft size={20} />
        </Link>

        <h2
          style={{
            fontSize: 16,
            fontWeight: 500,
            letterSpacing: "0.04em",
            background: "linear-gradient(to right, #f97316, #ea580c)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          {t.profile.title}
        </h2>
      </div>

      {/* ===== Content ===== */}
      <div style={{ padding: "20px 20px 32px" }}>
        {/* Persona Cards */}
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{
            position: "relative",
            height: 240,
            marginBottom: 24,
            marginRight: 12,
            touchAction: "pan-y",
          }}
        >
          {[...personaCards]
            .map((card, i) => {
              const rel = i - activePersona;
              const isPassed = rel < 0;
              const isActive = rel === 0;
              const stackPos = rel > 0 ? rel : 0;

              let tx: number,
                ty: number,
                rot: number,
                sc: number,
                op: number,
                z: number;

              if (isPassed) {
                tx = -420; ty = -20; rot = -12; sc = 0.9; op = 0; z = 0;
              } else if (isActive) {
                tx = dragX; ty = 0; rot = dragX * 0.03; sc = 1; op = 1; z = personaCards.length;
              } else {
                tx = stackPos * 6; ty = stackPos * 6; rot = stackPos * 1.2;
                sc = 1 - stackPos * 0.02; op = stackPos > 2 ? 0 : 1;
                z = personaCards.length - stackPos;
              }

              return { card, i, isActive, isPassed, stackPos, tx, ty, rot, sc, op, z };
            })
            .sort((a, b) => a.z - b.z)
            .map(
              ({ card, i, isActive, isPassed, stackPos, tx, ty, rot, sc, op, z }) => (
                <div
                  key={card.id}
                  onClick={() =>
                    !isActive && !isPassed && switchPersona(i)
                  }
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      isActive || stackPos === 1 ? "#ffffff" : "#eeedeb",
                    border:
                      isActive || stackPos === 1
                        ? "1px solid #ebebeb"
                        : "1px solid #e0e0e0",
                    borderRadius: 20,
                    padding: "22px 20px",
                    overflow: "hidden",
                    cursor: isActive
                      ? "default"
                      : isPassed
                        ? "default"
                        : "pointer",
                    transition:
                      dragX !== 0 && isActive
                        ? "none"
                        : "all 0.45s cubic-bezier(0.34, 1.4, 0.64, 1)",
                    transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(${sc})`,
                    transformOrigin: "bottom left",
                    opacity: op,
                    zIndex: z,
                    boxShadow: isActive
                      ? "0 6px 24px rgba(0,0,0,0.1)"
                      : "0 2px 8px rgba(0,0,0,0.04)",
                    pointerEvents: isPassed
                      ? ("none" as const)
                      : ("auto" as const),
                  }}
                >
                  {(isActive || stackPos === 1) && (
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 3,
                        background: isActive
                          ? "linear-gradient(90deg, #f97316, #fdba74)"
                          : "linear-gradient(90deg, #e5e5e5, #d4d4d4)",
                      }}
                    />
                  )}

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom:
                        isActive || stackPos === 1 ? 14 : 0,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <div
                        style={{
                          width: 4,
                          height: 16,
                          borderRadius: 2,
                          background: isActive
                            ? "linear-gradient(to bottom, #f97316, #ea580c)"
                            : "#c7c7cc",
                        }}
                      />
                      <span
                        style={{
                          fontSize: 14,
                          fontWeight: 500,
                          color: isActive ? "#171717" : "#999",
                        }}
                      >
                        {card.title}
                      </span>
                      {isActive && (
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 500,
                            color: "#f97316",
                            background: "#fff7ed",
                            padding: "2px 8px",
                            borderRadius: 999,
                          }}
                        >
                          {t.profile.current}
                        </span>
                      )}
                    </div>
                    {isActive && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingPersona(card);
                        }}
                        style={{
                          padding: "6px 16px",
                          borderRadius: 999,
                          border: "none",
                          background: "linear-gradient(135deg, #f97316, #ea580c)",
                          color: "#ffffff",
                          fontSize: 12,
                          fontWeight: 400,
                          cursor: "pointer",
                          boxShadow: "0 2px 8px rgba(249,115,22,0.25)",
                        }}
                      >
                        {t.common.edit}
                      </button>
                    )}
                  </div>

                  {(isActive || stackPos === 1) && (
                    <>
                      <p
                        style={{
                          fontSize: 13,
                          fontWeight: 300,
                          lineHeight: 1.7,
                          color: "#525252",
                          marginBottom: 14,
                        }}
                      >
                        {card.description}
                      </p>
                      <div>
                        <p
                          style={{
                            fontSize: 11,
                            color: "#a3a3a3",
                            fontWeight: 400,
                            letterSpacing: "0.04em",
                            textTransform: "uppercase" as const,
                            marginBottom: 8,
                          }}
                        >
                          {t.profile.stylePreference}
                        </p>
                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap" as const,
                            gap: 6,
                          }}
                        >
                          {card.tags.map((tag) => (
                            <span
                              key={tag}
                              style={{
                                padding: "5px 12px",
                                borderRadius: 999,
                                background: "#f9fafb",
                                border: "1px solid #ebebeb",
                                fontSize: 11,
                                fontWeight: 400,
                                color: "#525252",
                              }}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )
            )}
        </div>

        {/* Persona Dots */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 6,
            marginBottom: 20,
          }}
        >
          {personaCards.map((_, i) => (
            <button
              key={i}
              onClick={() => switchPersona(i)}
              style={{
                width: activePersona === i ? 18 : 6,
                height: 6,
                borderRadius: 999,
                border: "none",
                background: activePersona === i ? "#f97316" : "#d4d4d4",
                cursor: "pointer",
                transition: "all 0.25s ease",
                padding: 0,
              }}
            />
          ))}
        </div>

        {/* Menu Items */}
        <div
          style={{
            background: "#f9fafb",
            border: "1px solid #f0f0f0",
            borderRadius: 20,
            overflow: "hidden",
            marginBottom: 16,
          }}
        >
          {menuItems.map((item, index) => (
            <button
              key={index}
              onClick={() => setActivePanel(item.panelId)}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "14px 16px",
                border: "none",
                borderBottom:
                  index < menuItems.length - 1
                    ? "1px solid #f0f0f0"
                    : "none",
                background: "transparent",
                cursor: "pointer",
                transition: "background 0.15s ease",
                textAlign: "left",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "#f5f5f5")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "transparent")
              }
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: item.bg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <item.icon size={16} color={item.color} />
              </div>
              <span
                style={{
                  flex: 1,
                  fontSize: 14,
                  fontWeight: 300,
                  color: "#171717",
                }}
              >
                {item.label}
              </span>
              <ChevronRight size={16} color="#c7c7cc" />
            </button>
          ))}
        </div>

        {/* Version */}
        <p
          style={{
            textAlign: "center",
            fontSize: 11,
            color: "#c7c7cc",
            fontWeight: 300,
          }}
        >
          Version 1.0.0
        </p>
      </div>

      {/* ===== Setting Panels ===== */}
      <SlidePanel
        open={activePanel === "language"}
        onClose={() => setActivePanel(null)}
        title={t.profile.language}
      >
        <LanguagePanel />
      </SlidePanel>

      <SlidePanel
        open={editingPersona !== null}
        onClose={() => setEditingPersona(null)}
        title={`${t.profile.editPersona} · ${editingPersona?.title || ""}`}
      >
        {editingPersona && (
          <PersonaEditPanel
            persona={editingPersona}
            onSave={savePersonaEdit}
            onCancel={() => setEditingPersona(null)}
          />
        )}
      </SlidePanel>
    </div>
  );
}
