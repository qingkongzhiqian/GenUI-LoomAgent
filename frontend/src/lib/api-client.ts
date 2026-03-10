/**
 * Python 后端 API 客户端
 * 开发模式：使用 Next.js 代理避免跨域
 * 生产模式（App）：直接调用后端 API
 */

import { ApiError, NetworkError } from "./errors";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8000";

const isCapacitorApp = () => {
  if (typeof window === "undefined") return false;
  const isCapacitorProtocol = 
    window.location.protocol === "capacitor:" ||
    window.location.protocol === "ionic:";
  const hasCapacitorObject = 
    (window as unknown as { Capacitor?: unknown }).Capacitor !== undefined;
  const isFileProtocol = window.location.protocol === "file:";
  return isCapacitorProtocol || hasCapacitorObject || isFileProtocol;
};

const getApiBase = () => {
  if (typeof window === "undefined") {
    return BACKEND_URL;
  }
  if (isCapacitorApp()) {
    return BACKEND_URL;
  }
  return "/api/backend";
};

function getHeaders(): Record<string, string> {
  return { "Content-Type": "application/json" };
}

/* ---- Component Action Protocol ---- */

export interface ComponentAction {
  type: string;
  componentName: string;
  payload: Record<string, unknown>; // { productId, productTitle, ... }
}

/* ---- Message & Stream Types ---- */

export interface Message {
  role: "user" | "assistant";
  content: string;
  component?: ComponentDataSingle | ComponentDataComposite | null;
  components?: (ComponentDataSingle | ComponentDataComposite)[];
  action?: ComponentAction;
}

/** 子任务记录 */
export interface SubTaskRecord {
  task_id: string;
  query: string;
  intent: "chat" | "service_call";
  services_called: string[];
  status: string;
  has_component: boolean;
}

/** 叙事流建议操作 */
export interface NarrativeAction {
  label: string;
  query: string;
}

/** 叙事流结构化数据 — 融合内容、组件、情绪 */
export interface NarrativeData {
  opener?: string;
  insight?: string;
  mood?: "enthusiastic" | "analytical" | "caring" | "playful" | "neutral";
  next_actions?: NarrativeAction[];
}

/** 执行计划中的步骤 */
export interface PlanStepRecord {
  step_id: number;
  action: "call_service" | "chat" | "synthesize";
  service_id?: string;
  reason: string;
  depends_on?: number[];
  status?: string;
  has_component?: boolean;
}

/** AG-UI protocol event (wire format uses camelCase). */
export interface AGUIEvent {
  type: string;
  timestamp?: number;
  // Lifecycle
  threadId?: string;
  runId?: string;
  result?: unknown;
  // Step
  stepName?: string;
  // Text message
  messageId?: string;
  role?: string;
  delta?: string;
  // Tool call
  toolCallId?: string;
  toolCallName?: string;
  parentMessageId?: string;
  content?: unknown;
  // Activity
  activityType?: string;
  patch?: unknown[];
  // Custom
  name?: string;
  value?: unknown;
  // Error
  message?: string;
  code?: string;
}

/** @deprecated kept as alias during migration */
export type StreamChunk = AGUIEvent;

/* ---- Component Data (single or composite) ---- */

export interface ComponentDataSingle {
  name: string;
  props: Record<string, unknown>;
}

export interface ComponentDataComposite {
  layout: "vertical" | "horizontal" | "grid";
  children: ComponentDataSingle[];
}

export type ComponentData = ComponentDataSingle | ComponentDataComposite | null;

export interface ComponentPreview {
  name: string;
  count?: number;
}

/* ---- Helpers ---- */

async function fetchWithRetry(
  input: RequestInfo,
  init?: RequestInit,
  retries = 2,
  delay = 1000,
): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(input, init);
      if (res.ok || res.status < 500 || attempt >= retries) return res;
    } catch (err) {
      if (attempt >= retries) {
        if (err instanceof TypeError && (err.message.includes("fetch") || err.message.includes("network"))) {
          throw new NetworkError();
        }
        throw err;
      }
    }
    await new Promise((r) => setTimeout(r, delay * (attempt + 1)));
  }
}

export function isSingleComponent(c: ComponentData): c is ComponentDataSingle {
  return c !== null && "name" in c;
}

export function isCompositeComponent(c: ComponentData): c is ComponentDataComposite {
  return c !== null && "children" in c;
}

/* ---- Environment Context (emotional awareness) ---- */

export interface BehaviorSignals {
  avgMessageLength: number;
  shortMessageStreak: number;
  lastMessageIntervalSec: number;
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

/* ---- App Context (client state) ---- */

export interface AppContext {
  viewHistory: string[];
  preferences: Record<string, unknown>;
}

/* ---- Service Info ---- */

export interface ServiceInfo {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
}

export async function getServices(): Promise<ServiceInfo[]> {
  const res = await fetchWithRetry(`${getApiBase()}/api/services/enabled`, {
    headers: getHeaders(),
  });
  if (!res.ok) return [];
  return res.json();
}

export async function sendChat(
  messages: Message[],
  threadId?: string,
  action?: ComponentAction,
  context?: AppContext,
  envContext?: EnvironmentContext,
  selectedServices?: string[],
  personaTitle?: string,
  personaDescription?: string,
): Promise<{
  threadId: string;
  message: string;
  component: ComponentData;
  components: ComponentData[];
  narrative: NarrativeData;
  intents: string[];
  sub_tasks: SubTaskRecord[];
  is_multi_intent: boolean;
}> {
  const res = await fetchWithRetry(`${getApiBase()}/api/chat`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      messages,
      thread_id: threadId,
      action,
      context,
      env_context: envContext,
      selected_services: selectedServices ?? [],
      persona_title: personaTitle || null,
      persona_description: personaDescription || null,
    }),
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    const detail = (errBody as { detail?: string })?.detail || "请求失败";
    throw new ApiError(res.status, detail);
  }
  const data = await res.json();
  return {
    threadId: data.thread_id,
    message: data.message,
    component: data.component ?? null,
    components: data.components ?? [],
    narrative: data.narrative ?? {},
    intents: data.intents ?? [],
    sub_tasks: data.sub_tasks ?? [],
    is_multi_intent: data.is_multi_intent ?? false,
  };
}

export async function streamChat(
  messages: Message[],
  threadId?: string,
  onChunk?: (chunk: AGUIEvent) => void,
  action?: ComponentAction,
  context?: AppContext,
  envContext?: EnvironmentContext,
  selectedServices?: string[],
  personaTitle?: string,
  personaDescription?: string,
): Promise<{
  threadId: string;
  fullContent: string;
  component: ComponentData;
  components: ComponentData[];
  narrative: NarrativeData;
  intents: string[];
  sub_tasks: SubTaskRecord[];
  is_multi_intent: boolean;
  execution_plan: PlanStepRecord[];
}> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);
  const res = await fetch(`${BACKEND_URL}/api/chat/stream`, {
    signal: controller.signal,
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      messages,
      thread_id: threadId,
      action,
      context,
      env_context: envContext,
      selected_services: selectedServices ?? [],
      persona_title: personaTitle || null,
      persona_description: personaDescription || null,
    }),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    const detail = (errBody as { detail?: string })?.detail || "请求失败";
    throw new ApiError(res.status, detail);
  }

  const reader = res.body?.getReader();
  const decoder = new TextDecoder();
  let fullContent = "";
  let finalThreadId = threadId || "";
  const component: ComponentData = null;
  const components: ComponentData[] = [];
  let narrative: NarrativeData = {};
  const intents: string[] = [];
  const sub_tasks: SubTaskRecord[] = [];
  const is_multi_intent = false;
  let execution_plan: PlanStepRecord[] = [];
  let buffer = "";

  clearTimeout(timeout);
  if (reader) {
    while (true) {
      const { done, value } = await reader.read();
      if (value) buffer += decoder.decode(value, { stream: !done });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data: ")) continue;
        try {
          const evt: AGUIEvent = JSON.parse(trimmed.slice(6));

          switch (evt.type) {
            case "RUN_STARTED":
              finalThreadId = evt.threadId ?? finalThreadId;
              break;

            case "TEXT_MESSAGE_CONTENT":
            case "TEXT_MESSAGE_CHUNK":
              if (evt.delta) fullContent += evt.delta;
              break;

            case "ACTIVITY_SNAPSHOT": {
              if (evt.activityType === "EXECUTION_PLAN") {
                const payload = evt.content as { steps?: PlanStepRecord[] };
                if (payload?.steps) execution_plan = payload.steps;
              }
              break;
            }

            case "ACTIVITY_DELTA": {
              if (evt.activityType === "EXECUTION_PLAN" && evt.patch) {
                for (const op of evt.patch as { op: string; path: string; value: unknown }[]) {
                  const match = op.path.match(/^\/steps\/(\d+)\/status$/);
                  if (match && op.op === "replace") {
                    const idx = parseInt(match[1], 10);
                    if (execution_plan[idx]) {
                      execution_plan = execution_plan.map((s, i) =>
                        i === idx ? { ...s, status: op.value as string } : s,
                      );
                    }
                  }
                }
              }
              break;
            }

            case "CUSTOM": {
              if (evt.name === "genui:components") {
                const val = evt.value as ComponentData[];
                if (Array.isArray(val)) {
                  for (const c of val) if (c) components.push(c);
                }
              } else if (evt.name === "genui:narrative") {
                narrative = evt.value as NarrativeData;
              } else if (evt.name === "genui:clarify") {
                // handled in onChunk callback
              }
              break;
            }

            case "RUN_ERROR":
              throw new Error(evt.message || "Agent error");

            case "RUN_FINISHED":
              finalThreadId = evt.threadId ?? finalThreadId;
              break;
          }

          onChunk?.(evt);
        } catch (e) {
          if (e instanceof SyntaxError) continue;
          throw e;
        }
      }
      if (done) break;
    }
  }

  const finalComponent = components.length > 0
    ? (components.length === 1 ? components[0] : { layout: "vertical" as const, children: components.flatMap(c => c && "children" in c ? (c as ComponentDataComposite).children : c ? [c as ComponentDataSingle] : []) })
    : component;

  return {
    threadId: finalThreadId,
    fullContent,
    component: finalComponent,
    components,
    narrative,
    intents,
    sub_tasks,
    is_multi_intent,
    execution_plan,
  };
}

export interface ThreadResponse {
  id: string;
  title: string;
  user_id: string;
  updated_at: string;
  last_message_preview?: string;
}

export async function getThreads(): Promise<ThreadResponse[]> {
  const res = await fetchWithRetry(`${getApiBase()}/api/threads`, { headers: getHeaders() });
  if (!res.ok) return [];
  return res.json();
}

export async function createThread(title?: string) {
  const res = await fetch(`${getApiBase()}/api/threads`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ title }),
  });
  return res.json();
}

export async function deleteThread(threadId: string) {
  await fetch(`${getApiBase()}/api/threads/${threadId}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
}

export async function getThreadMessages(threadId: string) {
  const res = await fetchWithRetry(`${getApiBase()}/api/threads/${threadId}/messages`, {
    headers: getHeaders(),
  });
  if (!res.ok) return [];
  return res.json();
}
