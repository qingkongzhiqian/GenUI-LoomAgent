import type { RefObject } from "react";
import type { ChatMessage } from "@/hooks/use-custom-chat";
import type { ComponentAction, ServiceInfo } from "@/lib/api-client";
import type { ThreadSummary } from "@/types/chat";

export interface ChatLayoutProps {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  backendOk: boolean | null;
  input: string;
  mcpServices: ServiceInfo[];
  selectedServices: string[];
  threads: ThreadSummary[];
  onInputChange: (v: string) => void;
  onSubmit: (text?: string) => void;
  onStop: () => void;
  onToggleService: (id: string) => void;
  onSetAutoMode: () => void;
  onComponentAction: (action: ComponentAction) => void;
  onLoadThread: (id: string) => void;
  onClearMessages: () => void;
  onRetryLast: () => void;
  onActionChip: (query: string) => void;
  messagesEndRef: RefObject<HTMLDivElement | null>;
}
