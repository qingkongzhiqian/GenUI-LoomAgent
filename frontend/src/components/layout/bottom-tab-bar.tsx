"use client";

import { MessageCircle, Zap, ListChecks, Heart } from "lucide-react";
import { useT } from "@/i18n";
import styles from "./bottom-tab-bar.module.css";

export type TabType = "chat" | "skills" | "insights" | "profile";

interface TabItem {
  id: TabType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface BottomTabBarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export function BottomTabBar({ activeTab, onTabChange }: BottomTabBarProps) {
  const t = useT();
  const localTabs: TabItem[] = [
    { id: "chat", label: t.tabs.chat, icon: MessageCircle },
    { id: "skills", label: t.tabs.skills, icon: Zap },
    { id: "insights", label: t.tabs.insights, icon: ListChecks },
    { id: "profile", label: t.tabs.profile, icon: Heart },
  ];
  return (
    <nav className={styles.bar}>
      <div className={styles.barInner}>
        {localTabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`${styles.tab} ${isActive ? styles.tabActive : ""}`}
            >
              <tab.icon className={`${styles.icon} ${isActive ? styles.iconActive : ""}`} />
              <span className={styles.label}>{tab.label}</span>
              {isActive && <div className={styles.indicator} />}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
