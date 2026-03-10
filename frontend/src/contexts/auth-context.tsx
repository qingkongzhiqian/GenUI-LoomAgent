"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { useT } from "@/i18n";

export interface Persona {
  id: string;
  title: string;
  description: string;
  tags: string[];
  is_active: boolean;
}

export interface UserSettings {
  [key: string]: unknown;
  notification: {
    push: boolean;
    deals: boolean;
    priceAlert: boolean;
    newContent: boolean;
    system: boolean;
    sound: boolean;
    vibrate: boolean;
    badge: boolean;
    doNotDisturb: boolean;
    dndStart: string;
    dndEnd: string;
  };
  privacy: {
    dataCollection: boolean;
    crashReport: boolean;
    personalizedAds: boolean;
    searchHistory: boolean;
    browseHistory: boolean;
  };
  appearance: {
    theme: string;
    fontSize: string;
  };
  language: string;
}

export interface UserData {
  id: string;
  nickname: string;
  avatar_url: string | null;
  membership: string;
  personas: Persona[];
  settings: UserSettings;
  preferences: {
    priceRange?: number[];
    brands: string[];
    categories: string[];
  };
}

interface AuthContextType {
  user: UserData | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  logout: () => void;
  updateUser: (data: Partial<UserData>) => Promise<void>;
  getActivePersona: () => Persona | null;
}

const PERSONAS_STORAGE_KEY = "loom_personas";

const AuthContext = createContext<AuthContextType | null>(null);

function loadPersonasFromStorage(): Persona[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PERSONAS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch { /* ignore */ }
  return null;
}

function savePersonasToStorage(personas: Persona[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PERSONAS_STORAGE_KEY, JSON.stringify(personas));
  } catch { /* ignore */ }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const t = useT();

  const makeDefaultPersonas = useCallback((): Persona[] => [
    {
      id: "persona-1",
      title: t.personas.efficiency.title,
      description: t.personas.efficiency.description,
      tags: [...t.personas.efficiency.tags],
      is_active: true,
    },
    {
      id: "persona-2",
      title: t.personas.creative.title,
      description: t.personas.creative.description,
      tags: [...t.personas.creative.tags],
      is_active: false,
    },
    {
      id: "persona-3",
      title: t.personas.learning.title,
      description: t.personas.learning.description,
      tags: [...t.personas.learning.tags],
      is_active: false,
    },
  ], [t]);

  const [user, setUser] = useState<UserData>(() => {
    const storedPersonas = loadPersonasFromStorage();
    return {
      id: "anonymous",
      nickname: t.common.user,
      avatar_url: null,
      membership: "free",
      personas: storedPersonas || makeDefaultPersonas(),
      settings: {
        notification: {
          push: true, deals: true, priceAlert: true, newContent: false,
          system: true, sound: true, vibrate: true, badge: true,
          doNotDisturb: false, dndStart: "22:00", dndEnd: "08:00",
        },
        privacy: {
          dataCollection: true, crashReport: true, personalizedAds: false,
          searchHistory: true, browseHistory: true,
        },
        appearance: { theme: "system", fontSize: "medium" },
        language: "zh-CN",
      },
      preferences: { brands: [], categories: [] },
    };
  });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync nickname with locale change
    setUser((prev) => {
      if (prev.nickname === t.common.user) return prev;
      return { ...prev, nickname: t.common.user };
    });
  }, [t]);

  const updateUser = useCallback(async (data: Partial<UserData>) => {
    setUser((prev) => {
      const next = { ...prev, ...data };
      if (data.personas) {
        savePersonasToStorage(data.personas);
      }
      return next;
    });
  }, []);

  const getActivePersona = useCallback((): Persona | null => {
    return user.personas.find((p) => p.is_active) || null;
  }, [user.personas]);

  const value: AuthContextType = {
    user,
    isLoading: false,
    isAuthenticated: true,
    logout: () => {},
    updateUser,
    getActivePersona,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
