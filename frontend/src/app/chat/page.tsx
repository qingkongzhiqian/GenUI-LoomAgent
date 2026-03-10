"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useCustomChat } from "@/hooks/use-custom-chat";
import { useEnvironment } from "@/hooks/use-environment";
import { useT } from "@/i18n";
import type { ComponentAction, ServiceInfo } from "@/lib/api-client";
import { getServices } from "@/lib/api-client";
import { useAuth } from "@/contexts/auth-context";
import { formatThreads } from "@/types/chat";
import type { ThreadResponse } from "@/lib/api-client";

import { MobileChatLayout } from "./components/mobile-chat-layout";
import { DesktopChatLayout } from "./components/desktop-chat-layout";
import type { ChatLayoutProps } from "./types";

const API_BASE = "/api/backend";

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return isDesktop;
}

export default function ChatPage() {
  const isDesktop = useIsDesktop();
  const t = useT();

  const [backendOk, setBackendOk] = useState<boolean | null>(null);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [mcpServices, setMcpServices] = useState<ServiceInfo[]>([]);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  const {
    messages, isLoading, error,
    sendMessage, sendAction, stopStreaming, retryLast,
    loadThreads, loadThread, threads, clearMessages,
  } = useCustomChat();
  const { getEnvironment, trackMessage } = useEnvironment();
  const { getActivePersona } = useAuth();

  const historyThreads = formatThreads(threads as ThreadResponse[], t);

  useEffect(() => {
    getServices().then(setMcpServices).catch(() => {});
  }, []);

  const toggleService = useCallback((id: string) => {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );
  }, []);

  const setAutoMode = useCallback(() => {
    setSelectedServices([]);
  }, []);

  const handleComponentAction = useCallback(
    (action: ComponentAction) => {
      const p = getActivePersona();
      trackMessage((action.payload.title as string) || action.type);
      sendAction(action, undefined, getEnvironment(), selectedServices, p?.title, p?.description);
    },
    [sendAction, trackMessage, getEnvironment, selectedServices, getActivePersona],
  );

  useEffect(() => {
    fetch(`${API_BASE}/health`).then((r) => r.ok).then(setBackendOk).catch(() => setBackendOk(false));
  }, []);

  useEffect(() => { loadThreads(); }, [loadThreads]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = useCallback(
    async (text?: string) => {
      const content = text || input;
      if (!content.trim() || isLoading) return;
      setInput("");
      trackMessage(content);
      const p = getActivePersona();
      await sendMessage(content, undefined, getEnvironment(), selectedServices, p?.title, p?.description);
    },
    [input, isLoading, sendMessage, trackMessage, getEnvironment, selectedServices, getActivePersona],
  );

  const handleActionChip = useCallback(
    (query: string) => {
      const p = getActivePersona();
      sendMessage(query, undefined, getEnvironment(), selectedServices, p?.title, p?.description);
    },
    [sendMessage, getEnvironment, selectedServices, getActivePersona],
  );

  const layoutProps: ChatLayoutProps = {
    messages,
    isLoading,
    error,
    backendOk,
    input,
    mcpServices,
    selectedServices,
    threads: historyThreads,
    onInputChange: setInput,
    onSubmit: handleSubmit,
    onStop: stopStreaming,
    onToggleService: toggleService,
    onSetAutoMode: setAutoMode,
    onComponentAction: handleComponentAction,
    onLoadThread: loadThread,
    onClearMessages: clearMessages,
    onRetryLast: retryLast,
    onActionChip: handleActionChip,
    messagesEndRef,
  };

  return isDesktop
    ? <DesktopChatLayout {...layoutProps} />
    : <MobileChatLayout {...layoutProps} />;
}
