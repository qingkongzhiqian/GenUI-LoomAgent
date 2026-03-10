"use client";

import { cn } from "@/lib/utils";
import { useT } from "@/i18n";
import {
  BarChart3,
  Heart,
  ShoppingBag,
  Calendar,
  TrendingUp,
  Gift,
  Smile,
} from "lucide-react";

interface MoodData {
  emoji: string;
  label: string;
  percentage: number;
  color: string;
}

const weeklyMood: MoodData[] = [
  { emoji: "😊", label: "开心", percentage: 60, color: "bg-green-500" },
  { emoji: "😐", label: "平静", percentage: 30, color: "bg-amber-500" },
  { emoji: "😔", label: "低落", percentage: 10, color: "bg-neutral-400" },
];

interface PreferenceItem {
  category: string;
  percentage: number;
  color: string;
}

const shoppingPreferences: PreferenceItem[] = [
  { category: "数码", percentage: 45, color: "bg-blue-500" },
  { category: "家居", percentage: 30, color: "bg-green-500" },
  { category: "美食", percentage: 15, color: "bg-orange-500" },
  { category: "服饰", percentage: 10, color: "bg-pink-500" },
];

interface ImportantDate {
  id: string;
  title: string;
  date: string;
  daysLeft: number;
  icon: React.ReactNode;
}

const importantDates: ImportantDate[] = [
  {
    id: "1",
    title: "妈妈生日",
    date: "3月15日",
    daysLeft: 23,
    icon: <Gift className="w-5 h-5" />,
  },
  {
    id: "2",
    title: "纪念日",
    date: "4月1日",
    daysLeft: 40,
    icon: <Heart className="w-5 h-5" />,
  },
  {
    id: "3",
    title: "618 大促",
    date: "6月18日",
    daysLeft: 118,
    icon: <ShoppingBag className="w-5 h-5" />,
  },
];

interface InsightCard {
  id: string;
  title: string;
  value: string;
  trend?: string;
  trendUp?: boolean;
  icon: React.ReactNode;
}

const insightCards: InsightCard[] = [
  {
    id: "1",
    title: "本周对话",
    value: "23 次",
    trend: "+15%",
    trendUp: true,
    icon: <BarChart3 className="w-5 h-5" />,
  },
  {
    id: "2",
    title: "省钱金额",
    value: "¥328",
    trend: "+¥120",
    trendUp: true,
    icon: <TrendingUp className="w-5 h-5" />,
  },
];

export function InsightsPage() {
  const t = useT();

  const moodLabelMap: Record<string, string> = {
    "开心": t.insights.happy,
    "平静": t.insights.calm,
    "低落": t.insights.low,
  };

  const cardTitleMap: Record<string, string> = {
    "本周对话": t.insights.weeklyChats,
    "省钱金额": t.insights.savedAmount,
  };

  return (
    <div className="flex flex-col h-full bg-white text-neutral-900 overflow-y-auto max-w-3xl mx-auto">
      <header className="px-6 py-6 bg-white border-b border-gray-100 sticky top-0 z-30">
        <h1 className="text-xl font-light text-neutral-900 flex items-center gap-2 tracking-wide">
          <BarChart3 className="w-6 h-6 text-orange-500" />
          {t.insights.title}
        </h1>
        <p className="text-sm text-neutral-500 mt-1 font-light">{t.insights.subtitle}</p>
      </header>

      <div className="p-6 space-y-5 pb-24">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-3">
          {insightCards.map((card) => (
            <div
              key={card.id}
              className="bg-gray-50 rounded-[24px] p-5 border border-gray-200/50 shadow-[0_4px_16px_rgba(0,0,0,0.04)] hover:bg-gray-100 transition-colors"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-neutral-900 to-neutral-800 rounded-xl flex items-center justify-center mb-3 text-white shadow-[0_4px_16px_rgba(0,0,0,0.1)]">
                {card.icon}
              </div>
              <p className="text-sm text-neutral-500 font-light">{cardTitleMap[card.title] ?? card.title}</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-light text-neutral-900">{card.value}</span>
                {card.trend && (
                  <span
                    className={cn(
                      "text-xs font-normal",
                      card.trendUp ? "text-green-600" : "text-red-600"
                    )}
                  >
                    {card.trend}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Weekly Mood */}
        <div className="bg-gray-50 rounded-[32px] p-6 border border-gray-200/50 shadow-[0_12px_40px_rgba(0,0,0,0.06)]">
          <h2 className="font-light text-neutral-900 mb-5 flex items-center gap-2 tracking-wide text-lg">
            <Smile className="w-5 h-5 text-amber-500" />
            {t.insights.weeklyMood}
          </h2>
          <div className="space-y-4">
            {weeklyMood.map((mood) => (
              <div key={mood.label} className="flex items-center gap-3">
                <span className="text-2xl w-8">{mood.emoji}</span>
                <div className="flex-1">
                  <div className="flex justify-between mb-1.5">
                    <span className="text-sm text-neutral-600 font-light">{moodLabelMap[mood.label] ?? mood.label}</span>
                    <span className="text-sm font-normal text-neutral-900">
                      {mood.percentage}%
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden border border-gray-200/50">
                    <div
                      className={cn("h-full rounded-full transition-all duration-500", mood.color)}
                      style={{ width: `${mood.percentage}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="text-sm text-neutral-600 mt-5 p-4 bg-gray-50/60 rounded-2xl border border-gray-100 font-light leading-relaxed">
            💬 "这周整体状态不错，继续保持！有什么烦心事随时找我聊聊~"
          </p>
        </div>

        {/* Shopping Preferences */}
        <div className="bg-gray-50 rounded-[32px] p-6 border border-gray-200/50 shadow-[0_12px_40px_rgba(0,0,0,0.06)]">
          <h2 className="font-light text-neutral-900 mb-5 flex items-center gap-2 tracking-wide text-lg">
            <ShoppingBag className="w-5 h-5 text-orange-500" />
            {t.insights.shoppingPreference}
          </h2>
          <div className="flex h-3 rounded-full overflow-hidden mb-4 bg-gray-100 border border-gray-200/50">
            {shoppingPreferences.map((pref) => (
              <div
                key={pref.category}
                className={cn("h-full transition-all duration-500", pref.color)}
                style={{ width: `${pref.percentage}%` }}
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-2.5">
            {shoppingPreferences.map((pref) => (
              <div
                key={pref.category}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-br bg-gray-50 rounded-full border border-gray-200/50 shadow-[0_2px_12px_rgba(0,0,0,0.04)]"
              >
                <div className={cn("w-2 h-2 rounded-full", pref.color)} />
                <span className="text-sm text-neutral-700 font-light">{pref.category}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Important Dates */}
        <div className="bg-gray-50 rounded-[32px] p-6 border border-gray-200/50 shadow-[0_12px_40px_rgba(0,0,0,0.06)]">
          <h2 className="font-light text-neutral-900 mb-5 flex items-center gap-2 tracking-wide text-lg">
            <Calendar className="w-5 h-5 text-pink-500" />
            {t.insights.importantDates}
          </h2>
          <div className="space-y-3">
            {importantDates.map((date) => (
              <div
                key={date.id}
                className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50/60 hover:bg-gray-100 transition-colors border border-gray-100"
              >
                <div className="w-11 h-11 bg-gradient-to-br from-neutral-900 to-neutral-800 rounded-xl flex items-center justify-center shrink-0 text-white shadow-[0_4px_16px_rgba(0,0,0,0.1)]">
                  {date.icon}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <h3 className="font-light text-neutral-900 tracking-wide">{date.title}</h3>
                    <span className="text-xs font-normal bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">
                      {date.daysLeft} {t.insights.daysLater}
                    </span>
                  </div>
                  <p className="text-sm text-neutral-500 font-light mt-0.5">{date.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
