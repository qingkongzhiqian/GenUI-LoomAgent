"use client";

import { useState, useCallback, useEffect, useRef } from "react";

const ENV_STORAGE_KEY = "loom-env-state";

export interface BehaviorSignals {
  avgMessageLength: number; // 最近几条消息的平均长度
  shortMessageStreak: number; // 连续短消息数（<10字）
  lastMessageIntervalSec: number; // 距上条消息的秒数
}

export interface EnvironmentContext {
  currentHour: number;
  dayOfWeek: number;
  isWeekend: boolean;
  sessionCount: number;
  daysSinceLastVisit: number;
  messageCountInSession: number;
  isFirstMessageToday: boolean;
  behavior?: BehaviorSignals;
}

interface EnvPersisted {
  lastVisitDate: string; // ISO date string (YYYY-MM-DD)
  lastVisitTs: number; // timestamp ms
  todaySessionCount: number;
  todayDate: string; // YYYY-MM-DD
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function loadPersisted(): EnvPersisted {
  if (typeof window === "undefined") {
    return { lastVisitDate: todayStr(), lastVisitTs: Date.now(), todaySessionCount: 0, todayDate: todayStr() };
  }
  try {
    const raw = localStorage.getItem(ENV_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return { lastVisitDate: todayStr(), lastVisitTs: Date.now(), todaySessionCount: 0, todayDate: todayStr() };
}

function savePersisted(data: EnvPersisted) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ENV_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
}

export function useEnvironment() {
  const [messageCount, setMessageCount] = useState(0);
  const persistedRef = useRef<EnvPersisted>(loadPersisted());
  const initializedRef = useRef(false);
  const messageLengthsRef = useRef<number[]>([]); // track recent message lengths
  const lastMessageTimeRef = useRef<number>(0);

  // On mount: update visit tracking
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    lastMessageTimeRef.current = Date.now();

    const persisted = persistedRef.current;
    const today = todayStr();

    // Calculate days since last visit
    if (persisted.todayDate !== today) {
      // New day — reset session count, update last visit
      persisted.lastVisitDate = persisted.todayDate;
      persisted.lastVisitTs = Date.now();
      persisted.todaySessionCount = 1;
      persisted.todayDate = today;
    } else {
      // Same day — increment session count
      persisted.todaySessionCount += 1;
    }

    savePersisted(persisted);
    persistedRef.current = persisted;
  }, []);

  /** Call this each time a message is sent to track message count and behavior */
  const trackMessage = useCallback((messageContent?: string) => {
    setMessageCount((c) => c + 1);
    lastMessageTimeRef.current = Date.now();

    if (messageContent !== undefined) {
      const lengths = messageLengthsRef.current;
      lengths.push(messageContent.length);
      // keep last 10
      if (lengths.length > 10) lengths.shift();
    }
  }, []);

  /** Build the environment context snapshot to send with API requests */
  const getEnvironment = useCallback((): EnvironmentContext => {
    const now = new Date();
    const persisted = persistedRef.current;

    // Calculate days since last visit
    const lastDate = new Date(persisted.lastVisitDate);
    const todayDate = new Date(todayStr());
    const diffMs = todayDate.getTime() - lastDate.getTime();
    const daysSince = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));

    const dow = now.getDay();

    // Build behavior signals
    const lengths = messageLengthsRef.current;
    const avgLen = lengths.length > 0
      ? lengths.reduce((a, b) => a + b, 0) / lengths.length
      : 0;
    const shortStreak = lengths.length > 0
      ? [...lengths].reverse().findIndex((l) => l >= 10)
      : 0;
    const intervalSec = Math.floor((Date.now() - lastMessageTimeRef.current) / 1000);

    return {
      currentHour: now.getHours(),
      dayOfWeek: dow,
      isWeekend: dow === 0 || dow === 6,
      sessionCount: persisted.todaySessionCount,
      daysSinceLastVisit: daysSince,
      messageCountInSession: messageCount,
      isFirstMessageToday: persisted.todaySessionCount <= 1 && messageCount === 0,
      behavior: {
        avgMessageLength: Math.round(avgLen),
        shortMessageStreak: shortStreak === -1 ? lengths.length : shortStreak,
        lastMessageIntervalSec: intervalSec,
      },
    };
  }, [messageCount]);

  return {
    getEnvironment,
    trackMessage,
    messageCount,
  };
}
