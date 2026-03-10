"use client";

import { useState, useCallback, useRef } from "react";
import {
  Message,
  ComponentData,
  ComponentAction,
  ComponentPreview,
  NarrativeData,
  AppContext,
  EnvironmentContext,
  SubTaskRecord,
  PlanStepRecord,
  ThreadResponse,
  AGUIEvent,
  streamChat,
  sendChat,
  getThreads,
  getThreadMessages,
  createThread,
  deleteThread as apiDeleteThread,
} from "@/lib/api-client";
import { getErrorMessage } from "@/lib/errors";

export interface SourceItem {
  title: string;
  url: string;
  siteName?: string;
  icon?: string;
}

export interface ChatMessage extends Omit<Message, "component" | "components"> {
  id: string;
  isStreaming?: boolean;
  component?: ComponentData;
  components?: ComponentData[];
  componentPreview?: ComponentPreview | null;
  narrative?: NarrativeData;
  isAction?: boolean;
  actionLabel?: string;
  isFailed?: boolean;
  intents?: string[];
  sub_tasks?: SubTaskRecord[];
  is_multi_intent?: boolean;
  executionPlan?: PlanStepRecord[];
  activeStepId?: number;
  clarifyQuestion?: string;
  agentPhase?: string;
  sources?: SourceItem[];
}

/** Generate a human-readable label for a component action */
function actionToLabel(action: ComponentAction): string {
  if (action.type === "action_chip") {
    return (action.payload.label as string) || (action.payload.query as string) || "操作";
  }
  const labels: Record<string, string> = {
    item_action: `操作: ${action.payload.itemTitle || "项目"}`,
    row_action: `查看: ${action.payload.rowName || "行"}`,
    trip_action: `行程: ${action.payload.carrier || ""}`,
    metric_action: `指标: ${action.payload.label || ""}`,
  };
  return labels[action.type] || `操作: ${action.type}`;
}

/** Convert an action into a message content string for the AI */
function actionToContent(action: ComponentAction): string {
  if (action.type === "action_chip") {
    return (action.payload.query as string) || (action.payload.label as string) || "";
  }
  const title = (action.payload.itemTitle as string) || (action.payload.panelTitle as string) || "";
  if (title) {
    return `用户对「${title}」执行了 ${action.type} 操作`;
  }
  return `用户执行了操作: ${action.type}`;
}

export function useCustomChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [threadId, setThreadId] = useState<string | null>(null);
  const [threads, setThreads] = useState<ThreadResponse[]>([]);
  const streamRef = useRef("");
  const componentsRef = useRef<ComponentData[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const lastSendArgsRef = useRef<{ content: string; opts?: SendOpts } | null>(null);
  const rafRef = useRef<number>(0);
  const textDirtyRef = useRef(false);

  type SendOpts = {
    action?: ComponentAction;
    context?: AppContext;
    envContext?: EnvironmentContext;
    selectedServices?: string[];
    personaTitle?: string;
    personaDescription?: string;
    isAction?: boolean;
    actionLabel?: string;
  };

  const stopStreaming = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsLoading(false);
    setMessages((p) =>
      p.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m)),
    );
  }, []);

  const _send = useCallback(
    async (content: string, opts?: SendOpts) => {
      if (!content.trim() || isLoading) return;
      setError(null);
      setIsLoading(true);
      lastSendArgsRef.current = { content, opts };

      abortRef.current = new AbortController();

      const userMsg: ChatMessage = {
        id: `u_${Date.now()}`,
        role: "user",
        content,
        isAction: opts?.isAction,
        actionLabel: opts?.actionLabel,
      };
      setMessages((p) => [...p, userMsg]);

      const aiId = `a_${Date.now()}`;
      setMessages((p) => [
        ...p,
        { id: aiId, role: "assistant", content: "", isStreaming: true },
      ]);
      streamRef.current = "";
      componentsRef.current = [];
      textDirtyRef.current = false;

      const flushText = () => {
        rafRef.current = 0;
        if (!textDirtyRef.current) return;
        textDirtyRef.current = false;
        const snapshot = streamRef.current;
        setMessages((p) =>
          p.map((m) =>
            m.id === aiId ? { ...m, content: snapshot } : m,
          ),
        );
      };

      const scheduleTextFlush = () => {
        textDirtyRef.current = true;
        if (!rafRef.current) {
          rafRef.current = requestAnimationFrame(flushText);
        }
      };

      try {
        const MAX_HISTORY = 10;
        const recent = messages.slice(-MAX_HISTORY);
        const toSend: Message[] = [
          ...recent.map((m) => ({ role: m.role, content: m.content })),
          { role: "user", content },
        ];
        try {
          const result = await streamChat(
            toSend,
            threadId || undefined,
            (evt: AGUIEvent) => {
              switch (evt.type) {
                case "TEXT_MESSAGE_CONTENT":
                case "TEXT_MESSAGE_CHUNK": {
                  if (evt.delta) {
                    if (streamRef.current.length === 0) {
                      setMessages((p) =>
                        p.map((m) =>
                          m.id === aiId ? { ...m, agentPhase: undefined } : m,
                        ),
                      );
                    }
                    streamRef.current += evt.delta;
                    scheduleTextFlush();
                  }
                  break;
                }

                case "STEP_STARTED": {
                  const raw = evt.stepName ?? "";
                  const SYSTEM_NODES = ["initializer", "synthesizer"];
                  if (!raw || SYSTEM_NODES.includes(raw)) break;
                  const label = raw;
                  setMessages((p) =>
                    p.map((m) =>
                      m.id === aiId ? { ...m, agentPhase: label } : m,
                    ),
                  );
                  break;
                }

                case "STEP_FINISHED": {
                  break;
                }

                case "ACTIVITY_SNAPSHOT": {
                  if (evt.activityType === "EXECUTION_PLAN") {
                    const payload = evt.content as { steps?: PlanStepRecord[] };
                    if (payload?.steps) {
                      setMessages((p) =>
                        p.map((m) =>
                          m.id === aiId ? { ...m, executionPlan: payload.steps } : m,
                        ),
                      );
                    }
                  }
                  break;
                }

                case "ACTIVITY_DELTA": {
                  if (evt.activityType === "EXECUTION_PLAN" && evt.patch) {
                    setMessages((p) =>
                      p.map((m) => {
                        if (m.id !== aiId || !m.executionPlan) return m;
                        let plan = [...m.executionPlan];
                        for (const op of evt.patch as { op: string; path: string; value: unknown }[]) {
                          const match = op.path.match(/^\/steps\/(\d+)\/status$/);
                          if (match && op.op === "replace") {
                            const idx = parseInt(match[1], 10);
                            if (plan[idx]) {
                              plan = plan.map((s, i) =>
                                i === idx ? { ...s, status: op.value as string } : s,
                              );
                            }
                          }
                        }
                        return { ...m, executionPlan: plan };
                      }),
                    );
                  }
                  break;
                }

                case "TOOL_CALL_START": {
                  const stepId = parseInt(
                    (evt.toolCallId ?? "").replace("tc_", ""),
                    16,
                  );
                  if (!isNaN(stepId)) {
                    setMessages((p) =>
                      p.map((m) =>
                        m.id === aiId ? { ...m, activeStepId: stepId } : m,
                      ),
                    );
                  }
                  break;
                }

                case "CUSTOM": {
                  if (evt.name === "genui:components") {
                    const val = evt.value as ComponentData[];
                    if (Array.isArray(val)) {
                      componentsRef.current = [...componentsRef.current, ...val];
                      setMessages((p) =>
                        p.map((m) =>
                          m.id === aiId
                            ? { ...m, components: [...componentsRef.current], componentPreview: null }
                            : m,
                        ),
                      );
                    }
                  } else if (evt.name === "genui:sources") {
                    const val = evt.value as SourceItem[];
                    if (Array.isArray(val) && val.length > 0) {
                      setMessages((p) =>
                        p.map((m) =>
                          m.id === aiId ? { ...m, sources: val } : m,
                        ),
                      );
                    }
                  } else if (evt.name === "genui:clarify") {
                    const payload = evt.value as { question?: string };
                    if (payload?.question) {
                      setMessages((p) =>
                        p.map((m) =>
                          m.id === aiId
                            ? { ...m, clarifyQuestion: payload.question, isStreaming: false }
                            : m,
                        ),
                      );
                    }
                  }
                  break;
                }
              }
            },
            opts?.action,
            opts?.context,
            opts?.envContext,
            opts?.selectedServices,
            opts?.personaTitle,
            opts?.personaDescription,
          );

          if (rafRef.current) {
            cancelAnimationFrame(rafRef.current);
            rafRef.current = 0;
          }

          setMessages((p) =>
            p.map((m) =>
              m.id === aiId
                ? {
                    ...m,
                    content: result.fullContent,
                    component: result.component || m.component,
                    components: result.components.length > 0 ? result.components : m.components,
                    narrative: result.narrative,
                    componentPreview: null,
                    isStreaming: false,
                    intents: result.intents,
                    sub_tasks: result.sub_tasks,
                    is_multi_intent: result.is_multi_intent,
                    agentPhase: undefined,
                  }
                : m,
            ),
          );
          if (result.threadId) setThreadId(result.threadId);
        } catch (streamErr) {
          if (rafRef.current) {
            cancelAnimationFrame(rafRef.current);
            rafRef.current = 0;
          }
          if (streamErr instanceof DOMException && streamErr.name === "AbortError") {
            setMessages((p) =>
              p.map((m) =>
                m.id === aiId ? { ...m, isStreaming: false } : m,
              ),
            );
            return;
          }
          const result = await sendChat(
            toSend,
            threadId || undefined,
            opts?.action,
            opts?.context,
            opts?.envContext,
            opts?.selectedServices,
            opts?.personaTitle,
            opts?.personaDescription,
          );
          setMessages((p) =>
            p.map((m) =>
              m.id === aiId
                ? {
                    ...m,
                    content: result.message,
                    component: result.component,
                    components: result.components,
                    narrative: result.narrative,
                    componentPreview: null,
                    isStreaming: false,
                    intents: result.intents,
                    sub_tasks: result.sub_tasks,
                    is_multi_intent: result.is_multi_intent,
                  }
                : m,
            ),
          );
          if (result.threadId) setThreadId(result.threadId);
        }
      } catch (e) {
        if (rafRef.current) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = 0;
        }
        if (e instanceof DOMException && e.name === "AbortError") return;
        setError(getErrorMessage(e));
        setMessages((p) =>
          p.map((m) =>
            m.id === aiId ? { ...m, isStreaming: false, isFailed: true, content: m.content || "请求失败" } : m,
          ),
        );
      } finally {
        abortRef.current = null;
        setIsLoading(false);
      }
    },
    [messages, isLoading, threadId],
  );

  /** Send a regular text message */
  const sendMessage = useCallback(
    async (content: string, context?: AppContext, envContext?: EnvironmentContext, selectedServices?: string[], personaTitle?: string, personaDescription?: string) => {
      await _send(content, { context, envContext, selectedServices, personaTitle, personaDescription });
    },
    [_send],
  );

  /** Send a component action (converts to implicit user message) */
  const sendAction = useCallback(
    async (action: ComponentAction, context?: AppContext, envContext?: EnvironmentContext, selectedServices?: string[], personaTitle?: string, personaDescription?: string) => {
      const content = actionToContent(action);
      const label = actionToLabel(action);
      await _send(content, {
        action,
        context,
        envContext,
        selectedServices,
        personaTitle,
        personaDescription,
        isAction: true,
        actionLabel: label,
      });
    },
    [_send],
  );

  const retryLast = useCallback(async () => {
    if (isLoading) return;
    const lastAi = [...messages].reverse().find((m) => m.role === "assistant");
    if (!lastAi) return;

    setMessages((p) => p.filter((m) => m.id !== lastAi.id));

    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (lastUser) {
      setMessages((p) => p.filter((m) => m.id !== lastUser.id));
      const saved = lastSendArgsRef.current;
      await _send(lastUser.content, saved?.opts);
    }
  }, [messages, isLoading, _send]);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setThreadId(null);
    setError(null);
  }, []);

  const loadThreads = useCallback(async () => {
    try {
      const data = await getThreads();
      setThreads(data);
    } catch {
      setThreads([]);
    }
  }, []);

  const loadThread = useCallback(async (id: string) => {
    try {
      const rawMessages = await getThreadMessages(id);
      const loaded: ChatMessage[] = (rawMessages as Array<{
        id?: string;
        role: "user" | "assistant";
        content: string;
        component?: ComponentData;
        components?: ComponentData[];
        created_at?: string;
      }>).map((m, i) => ({
        id: m.id || `hist_${i}_${Date.now()}`,
        role: m.role,
        content: m.content,
        component: m.component ?? undefined,
        components: m.components ?? undefined,
      }));
      setMessages(loaded);
      setThreadId(id);
      setError(null);
    } catch {
      setError("加载对话历史失败");
    }
  }, []);

  const createNewThread = useCallback(async () => {
    clearMessages();
    await createThread();
    loadThreads();
  }, [clearMessages, loadThreads]);

  const deleteThread = useCallback(
    async (id: string) => {
      await apiDeleteThread(id);
      if (threadId === id) clearMessages();
      loadThreads();
    },
    [threadId, clearMessages, loadThreads],
  );

  return {
    messages,
    isLoading,
    error,
    threadId,
    threads,
    sendMessage,
    sendAction,
    stopStreaming,
    retryLast,
    clearMessages,
    loadThreads,
    loadThread,
    createNewThread,
    deleteThread,
  };
}
