"use client";

import { useState, useEffect, useRef } from "react";
import {
  Send,
  Sparkles,
  MoreVertical,
} from "lucide-react";

interface QuickAction {
  id: string;
  label: string;
  enabled: boolean;
  prompt: string;
}

const quickActions: QuickAction[] = [
  { id: "email", label: "Write email", enabled: true, prompt: "帮我写一封商务邮件" },
  { id: "meeting", label: "Schedule meeting", enabled: true, prompt: "帮我安排一次会议" },
  { id: "task", label: "Create task", enabled: true, prompt: "帮我生成一个待办清单" },
  { id: "analyze", label: "Analyze data", enabled: true, prompt: "帮我分析一下数据" },
];

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface ChatPageProps {
  userName?: string;
  onOpenSettings?: () => void;
}

export function ChatPage({ userName: _userName = "朋友", onOpenSettings }: ChatPageProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const idCounter = useRef(0);

  const handleSend = async (text?: string) => {
    const messageText = text || inputValue.trim();
    if (!messageText) return;

    const msgId = ++idCounter.current;
    const userMessage: Message = {
      id: `msg-${msgId}`,
      role: "user",
      content: messageText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    setTimeout(() => {
      const replyId = ++idCounter.current;
      const assistantMessage: Message = {
        id: `msg-${replyId}`,
        role: "assistant",
        content: `收到你的消息："${messageText}"。这是一个演示回复，实际功能需要连接后端服务。`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header with Glassmorphism */}
      <header className="relative flex items-center justify-between px-6 py-4 bg-white border-b border-gray-100">
        <div className="flex flex-col items-center flex-1">
          <h2 className="bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent font-light tracking-wider">
            LoomAgent
          </h2>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
            <p className="text-xs text-neutral-500 font-light">Online</p>
          </div>
        </div>
        <button
          onClick={onOpenSettings}
          className="absolute right-6 w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center border border-gray-100 hover:bg-gray-100 transition-colors"
        >
          <MoreVertical className="w-5 h-5 text-neutral-600" />
        </button>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4 pb-40">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-xl font-light text-neutral-900 mb-2 tracking-wide">
              你好，我是你的 AI 助手
            </h2>
            <p className="text-neutral-500 mb-6 font-light text-sm">
              我可以帮你处理各种任务
            </p>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {message.role === "assistant" && (
                  <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center mr-3 flex-shrink-0 shadow-md">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                )}
                <div
                  className={`max-w-[70%] rounded-[20px] px-5 py-3 shadow-[0_4px_16px_rgba(0,0,0,0.04)] ${
                    message.role === "user"
                      ? "bg-neutral-900 text-white"
                      : "bg-gray-50 text-neutral-900 border border-gray-100"
                  }`}
                >
                  <p className="text-sm leading-relaxed font-light">
                    {message.content}
                  </p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center shadow-md">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div className="bg-gray-50 border border-gray-100 rounded-[20px] px-5 py-3 shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
                  <div className="flex gap-1">
                    <span
                      className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0ms" }}
                    />
                    <span
                      className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce"
                      style={{ animationDelay: "200ms" }}
                    />
                    <span
                      className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce"
                      style={{ animationDelay: "400ms" }}
                    />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Quick Actions */}
      <div className="px-6 py-3">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {quickActions.map((action) => (
            <button
              key={action.id}
              onClick={() => action.enabled && handleSend(action.prompt)}
              className="px-4 py-2 bg-gray-50 border border-gray-100 text-neutral-700 rounded-full text-sm whitespace-nowrap hover:bg-gray-100 transition-all flex-shrink-0 shadow-sm font-light"
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input Area */}
      <div className="px-6 py-4 bg-white border-t border-gray-100">
        <div className="flex items-center gap-3">
          <div className="flex-1 bg-gray-50 rounded-full px-6 py-4 border border-gray-100 flex items-center gap-3 shadow-sm">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              className="flex-1 bg-transparent outline-none text-sm text-neutral-900 placeholder:text-neutral-400 font-light"
            />
            <button
              onClick={() => handleSend()}
              disabled={!inputValue.trim() || isLoading}
              className="flex-shrink-0 disabled:opacity-40"
            >
              <Send className="w-5 h-5 text-neutral-400 hover:text-orange-600 transition-colors" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
