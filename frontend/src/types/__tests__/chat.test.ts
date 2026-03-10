import { describe, it, expect } from "vitest";
import { formatThreads } from "../chat";
import type { ThreadResponse } from "@/lib/api-client";
import zh from "@/i18n/locales/zh";

const t = zh;

describe("formatThreads", () => {
  it("formats thread with today's date", () => {
    const now = new Date();
    const threads: ThreadResponse[] = [
      {
        id: "t1",
        title: "测试对话",
        user_id: "u1",
        updated_at: now.toISOString(),
        last_message_preview: "你好",
      },
    ];

    const result = formatThreads(threads, t);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("t1");
    expect(result[0].title).toBe("测试对话");
    expect(result[0].time).toMatch(/^今天/);
    expect(result[0].preview).toBe("你好");
  });

  it("formats thread from yesterday", () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const result = formatThreads(
      [{ id: "t2", title: "昨天的对话", user_id: "u1", updated_at: yesterday.toISOString() }],
      t
    );

    expect(result[0].time).toBe("昨天");
  });

  it("handles missing fields gracefully", () => {
    const result = formatThreads(
      [{ id: "", title: "", user_id: "u1", updated_at: "" }],
      t
    );

    expect(result[0].title).toBe("新对话");
    expect(result[0].preview).toBe("");
  });

  it("returns empty array for empty input", () => {
    expect(formatThreads([], t)).toEqual([]);
  });
});
