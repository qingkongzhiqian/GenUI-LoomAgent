import type { ThreadResponse } from "@/lib/api-client";
import type { Translations } from "@/i18n";

export type { ThreadResponse };

export interface ThreadSummary {
  id: string;
  title: string;
  time: string;
  preview: string;
}

export function formatThreads(threads: ThreadResponse[], t: Translations): ThreadSummary[] {
  return threads.map((tr) => {
    const updatedAt = tr.updated_at ? new Date(tr.updated_at) : new Date();
    const now = new Date();
    const diffMs = now.getTime() - updatedAt.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    let time = "";
    if (diffDays === 0)
      time = `${t.time.today} ${updatedAt.getHours()}:${String(updatedAt.getMinutes()).padStart(2, "0")}`;
    else if (diffDays === 1) time = t.time.yesterday;
    else if (diffDays < 7) time = t.time.daysAgo(diffDays);
    else time = t.time.lastWeek;

    return {
      id: tr.id || "",
      title: tr.title || t.chat.newChat,
      time,
      preview: tr.last_message_preview || "",
    };
  });
}
