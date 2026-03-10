"use client";

import { useState, useCallback } from "react";
import {
  ComponentRenderer,
  ComponentActionProvider,
} from "@/components/custom-chat/component-renderer";
import type { ComponentAction, ComponentData } from "@/lib/api-client";
import { ChevronLeft, Search } from "lucide-react";
import Link from "next/link";

/* ================================================================
   Types
   ================================================================ */

interface NarrativeAction {
  label: string;
  query: string;
}

interface MockScenario {
  id: string;
  title: string;
  category: "search" | "weather" | "amap" | "12306" | "composite";
  narrative: {
    opener: string;
    insight: string;
    mood: "enthusiastic" | "analytical" | "caring" | "playful" | "neutral";
    next_actions: NarrativeAction[];
  };
  component: ComponentData;
}

/* ================================================================
   Mock Scenarios
   ================================================================ */

const SCENARIOS: MockScenario[] = [
  // ========== 通用搜索 ==========
  {
    id: "search-datalist",
    title: "搜索结果列表",
    category: "search",
    narrative: {
      opener: "帮你搜了一下 2026 春节档的情况，今年竞争挺激烈的，给你整理了几条关键信息。",
      insight: "惊蛰无声是今年最大黑马，张艺谋这次谍战题材口碑炸裂，上映 7 天就破了 20 亿。如果你想轻松一点，飞驰人生 3 也不错，沈腾的喜剧一直很稳。",
      mood: "enthusiastic",
      next_actions: [
        { label: "票房走势", query: "看看春节档几部电影的票房走势" },
        { label: "惊蛰无声详情", query: "惊蛰无声这部电影怎么样" },
        { label: "附近影院", query: "附近有什么影院可以看惊蛰无声" },
      ],
    },
    component: {
      name: "DataList",
      props: {
        title: "「2026 春节档电影」搜索结果",
        searchKeyword: "2026 春节档电影",
        items: [
          { id: "1", title: "《惊蛰无声》票房破 20 亿，张艺谋谍战片口碑炸裂", subtitle: "新浪娱乐", description: "张艺谋执导的谍战大片《惊蛰无声》上映 7 天累计票房突破 20 亿元，成为春节档最大黑马。影片以抗日战争时期的地下情报战为背景...", badge: "热门", badgeColor: "orange", meta: ["2小时前", "8.5分"] },
          { id: "2", title: "《飞驰人生 3》首周末收获 15 亿，韩寒再创票房纪录", subtitle: "猫眼电影", description: "沈腾主演的赛车喜剧续作势头强劲，预售即破春节档纪录。影片延续前作热血风格...", badge: "推荐", badgeColor: "blue", meta: ["5小时前", "7.8分"] },
          { id: "3", title: "春节档总票房突破 67 亿，同比增长 18%", subtitle: "央视新闻", description: "据国家电影局统计，2026 年春节档期全国电影票房达到 67.5 亿元...", badge: "资讯", badgeColor: "green", meta: ["今天", "权威来源"] },
          { id: "4", title: "《镖人》动画大电影视效惊艳，国漫崛起引热议", subtitle: "豆瓣电影", description: "根据同名漫画改编的动画电影《镖人》以精良的制作水准获得观众好评...", meta: ["昨天", "8.2分"] },
        ],
      },
    },
  },
  {
    id: "search-graph",
    title: "票房走势图表",
    category: "search",
    narrative: {
      opener: "帮你拉了春节档前三部电影每天的票房数据，做了个走势图。",
      insight: "飞驰人生 3 首日最高但下滑明显，惊蛰无声虽然首日不是第一但跌幅最小，说明口碑在持续发酵。按这个趋势，惊蛰无声最终票房可能反超。",
      mood: "analytical",
      next_actions: [
        { label: "看柱状图对比", query: "用柱状图对比这几部电影的累计票房" },
        { label: "票房预测", query: "预测一下春节档最终票房" },
        { label: "历年对比", query: "和去年春节档对比怎么样" },
      ],
    },
    component: {
      name: "Graph",
      props: {
        title: "春节档电影票房走势（亿元）",
        data: {
          type: "line",
          labels: ["大年初一", "初二", "初三", "初四", "初五", "初六", "初七"],
          datasets: [
            { label: "惊蛰无声", data: [3.8, 3.5, 3.2, 2.9, 2.6, 2.3, 2.1] },
            { label: "飞驰人生3", data: [5.2, 4.8, 4.1, 3.6, 3.2, 2.9, 2.5] },
            { label: "镖人", data: [2.5, 2.3, 2.1, 1.9, 1.8, 1.7, 1.5] },
          ],
        },
      },
    },
  },
  {
    id: "search-metric",
    title: "数据概览",
    category: "search",
    narrative: {
      opener: "帮你汇总了今年春节档的核心数据，一眼看清整体情况。",
      insight: "总票房 67.5 亿，比去年涨了 18%，挺猛的。不过场均人次下降了 3%，说明虽然票房高但主要靠票价上涨和排片量带动，观众人数增长有限。",
      mood: "analytical",
      next_actions: [
        { label: "具体影片票房", query: "每部电影的票房分别是多少" },
        { label: "票价分析", query: "今年春节档平均票价是多少" },
      ],
    },
    component: {
      name: "MetricCard",
      props: {
        title: "2026 春节档概览",
        layout: "grid",
        items: [
          { id: "1", label: "总票房", value: "67.5", unit: "亿", change: "+18%", changeColor: "green", sparkline: [42, 48, 52, 55, 60, 64, 67.5] },
          { id: "2", label: "观影人次", value: "1.28", unit: "亿", change: "+12%", changeColor: "green" },
          { id: "3", label: "上映影片", value: "8", unit: "部" },
          { id: "4", label: "场均人次", value: "46", unit: "人", change: "-3%", changeColor: "red" },
        ],
      },
    },
  },
  {
    id: "search-detail",
    title: "电影详情",
    category: "search",
    narrative: {
      opener: "帮你查了惊蛰无声的详细信息，这部确实值得一看。",
      insight: "张艺谋+易烊千玺+章子怡的阵容很强，8.5 分在春节档算是非常高的了。138 分钟的片长虽然不短，但据观众反馈节奏很紧凑，完全不觉得长。",
      mood: "caring",
      next_actions: [
        { label: "附近影院排片", query: "附近哪个影院有惊蛰无声的排片" },
        { label: "观众评价", query: "惊蛰无声的观众评价怎么样" },
        { label: "同类型推荐", query: "还有什么好看的谍战片" },
      ],
    },
    component: {
      name: "DetailPanel",
      props: {
        title: "惊蛰无声",
        subtitle: "2026 · 谍战 / 剧情",
        status: { text: "热映中", color: "green" },
        rating: { score: 8.5, count: 12800, label: "口碑佳作" },
        sections: [
          { label: "导演", value: "张艺谋" },
          { label: "主演", value: "易烊千玺、章子怡、黄渤" },
          { label: "片长", value: "138分钟" },
          { label: "上映日期", value: "2026年1月28日（大年初一）" },
          { label: "累计票房", value: "20.3亿元" },
          { label: "简介", value: "1940年代，一名年轻的地下情报员打入敌人内部，在重重危险中传递关键情报。影片以精密的叙事和紧张的氛围，展现了一段鲜为人知的隐秘战争..." },
        ],
        actions: [
          { id: "buy", label: "购票", variant: "primary" },
          { id: "detail", label: "更多信息" },
        ],
      },
    },
  },

  // --- 搜索：排行榜 (DataList numbered) ---
  {
    id: "search-ranking",
    title: "排行榜",
    category: "search",
    narrative: {
      opener: "帮你整理了春节档票房排行榜，排名一目了然。",
      insight: "前三名咬得很紧，惊蛰无声靠口碑逆袭到了第一。镖人作为动画片能排第三非常不容易，国漫确实在崛起。后面几部差距就比较大了。",
      mood: "enthusiastic",
      next_actions: [
        { label: "看走势图", query: "画个票房走势图看看" },
        { label: "第一名详情", query: "惊蛰无声的详细信息" },
        { label: "历年排行", query: "和往年春节档票房排行对比" },
      ],
    },
    component: {
      name: "DataList",
      props: {
        title: "春节档票房排行榜（亿元）",
        variant: "numbered",
        items: [
          { id: "1", title: "惊蛰无声", value: "20.3亿", valueColor: "orange", description: "张艺谋执导谍战片，口碑炸裂", meta: ["谍战", "8.5分"] },
          { id: "2", title: "飞驰人生 3", value: "15.1亿", description: "韩寒导演，沈腾主演赛车喜剧", meta: ["喜剧", "7.8分"] },
          { id: "3", title: "镖人", value: "13.8亿", description: "国漫武侠动画大电影", meta: ["动画", "8.2分"] },
          { id: "4", title: "熊出没·重启未来", value: "8.2亿", description: "合家欢动画系列新作", meta: ["动画", "7.1分"] },
          { id: "5", title: "唐人街探案 4", value: "6.5亿", description: "推理喜剧系列第四部", meta: ["喜剧", "6.8分"] },
        ],
      },
    },
  },

  // --- 搜索：紧凑列表 (DataList compact) ---
  {
    id: "search-compact",
    title: "要点速览",
    category: "search",
    narrative: {
      opener: "今天的科技圈有不少大事，帮你快速过一遍。",
      insight: "最值得关注的是苹果发布会和 OpenAI 的新模型，这两个对行业影响最大。其他几条也值得了解，尤其是特斯拉的全自动驾驶获批这件事。",
      mood: "neutral",
      next_actions: [
        { label: "苹果发布会", query: "苹果春季发布会有什么新产品" },
        { label: "OpenAI 新模型", query: "OpenAI 最新模型有什么特点" },
        { label: "特斯拉自动驾驶", query: "特斯拉全自动驾驶怎么回事" },
      ],
    },
    component: {
      name: "DataList",
      props: {
        title: "今日科技要闻",
        variant: "compact",
        items: [
          { id: "1", title: "苹果春季发布会定档 3 月 25 日", icon: "🍎", badge: "重磅", badgeColor: "orange", subtitle: "预计发布新 iPad 和 MacBook Air" },
          { id: "2", title: "OpenAI 发布 GPT-5 Turbo 模型", icon: "🤖", badge: "AI", badgeColor: "blue", subtitle: "推理能力和速度大幅提升" },
          { id: "3", title: "特斯拉全自动驾驶获中国市场审批", icon: "🚗", badge: "汽车", badgeColor: "green", subtitle: "FSD v13 正式进入中国" },
          { id: "4", title: "字节跳动旗下 Pico 发布新一代 MR 头显", icon: "🥽", subtitle: "售价 2999 元起，对标 Vision Pro" },
          { id: "5", title: "英伟达 Q4 财报超预期，股价盘后涨 8%", icon: "📈", subtitle: "数据中心收入同比增长 120%" },
        ],
      },
    },
  },

  // --- 搜索：图片网格 (DataList media) ---
  {
    id: "search-media",
    title: "图片网格",
    category: "search",
    narrative: {
      opener: "帮你搜了春节档几部电影的海报和信息，看看哪部感兴趣。",
      insight: "从海报风格就能看出来，今年春节档类型很丰富——谍战、喜剧、动画、科幻都有。不像往年扎堆喜剧，选择面宽了很多。",
      mood: "playful",
      next_actions: [
        { label: "惊蛰无声", query: "惊蛰无声这部电影怎么样" },
        { label: "适合孩子看的", query: "春节档有什么适合带孩子看的电影" },
      ],
    },
    component: {
      name: "DataList",
      props: {
        title: "春节档电影海报",
        variant: "media",
        items: [
          { id: "1", title: "惊蛰无声", value: "8.5分", valueColor: "orange", meta: ["谍战", "张艺谋"], actionText: "查看详情" },
          { id: "2", title: "飞驰人生 3", value: "7.8分", meta: ["喜剧", "韩寒"], actionText: "查看详情" },
          { id: "3", title: "镖人", value: "8.2分", meta: ["动画", "武侠"], actionText: "查看详情" },
          { id: "4", title: "熊出没·重启未来", value: "7.1分", meta: ["动画", "合家欢"], actionText: "查看详情" },
        ],
      },
    },
  },

  // --- 搜索：柱状图 (Graph bar) ---
  {
    id: "search-bar-chart",
    title: "柱状图对比",
    category: "search",
    narrative: {
      opener: "帮你做了春节档各电影累计票房的柱状图，对比起来更直观。",
      insight: "惊蛰无声遥遥领先，比第二名飞驰人生 3 多了 5 亿多。前三名加起来占了总票房的 73%，头部效应很明显，后面几部的票房加起来还不到镖人一部。",
      mood: "analytical",
      next_actions: [
        { label: "看饼图占比", query: "用饼图看看各电影的票房占比" },
        { label: "日票房走势", query: "看看每天的票房走势" },
      ],
    },
    component: {
      name: "Graph",
      props: {
        title: "春节档累计票房对比（亿元）",
        data: {
          type: "bar",
          labels: ["惊蛰无声", "飞驰人生3", "镖人", "熊出没", "唐探4", "其他"],
          datasets: [
            { label: "票房", data: [20.3, 15.1, 13.8, 8.2, 6.5, 3.6] },
          ],
        },
      },
    },
  },

  // --- 搜索：饼图 (Graph pie) ---
  {
    id: "search-pie-chart",
    title: "饼图占比",
    category: "search",
    narrative: {
      opener: "给你画了个饼图，看看各电影在春节档总票房里的占比。",
      insight: "惊蛰无声独占 30%，加上飞驰人生 3 和镖人，前三名吃掉了七成以上的票房。今年的春节档马太效应比往年更明显，头部影片虹吸效应很强。",
      mood: "analytical",
      next_actions: [
        { label: "和去年对比", query: "去年春节档的票房分布是怎样的" },
        { label: "排片量占比", query: "各电影的排片量占比是多少" },
      ],
    },
    component: {
      name: "Graph",
      props: {
        title: "春节档票房占比",
        data: {
          type: "pie",
          labels: ["惊蛰无声", "飞驰人生3", "镖人", "熊出没", "唐探4", "其他"],
          datasets: [
            { label: "票房占比", data: [20.3, 15.1, 13.8, 8.2, 6.5, 3.6] },
          ],
        },
      },
    },
  },

  // --- 搜索：数据对比表格 (DataTable) ---
  {
    id: "search-table",
    title: "对比表格",
    category: "search",
    narrative: {
      opener: "帮你把春节档前三名的关键数据做了个对比表，一目了然。",
      insight: "惊蛰无声在评分和票房上都是第一，但票价最贵（片长长导致的）。飞驰人生 3 票价最亲民，上座率也不错。镖人作为动画片评分 8.2 非常亮眼。",
      mood: "analytical",
      next_actions: [
        { label: "买惊蛰无声的票", query: "帮我查附近惊蛰无声的排片" },
        { label: "更多电影对比", query: "把前五名都对比一下" },
      ],
    },
    component: {
      name: "DataTable",
      props: {
        title: "春节档 TOP3 电影对比",
        columns: ["票房（亿）", "评分", "票价（元）", "上座率"],
        rows: [
          { id: "1", name: "惊蛰无声", highlight: true, values: { "票房（亿）": 20.3, "评分": 8.5, "票价（元）": 58, "上座率": "82%" } },
          { id: "2", name: "飞驰人生3", values: { "票房（亿）": 15.1, "评分": 7.8, "票价（元）": 45, "上座率": "76%" } },
          { id: "3", name: "镖人", values: { "票房（亿）": 13.8, "评分": 8.2, "票价（元）": 48, "上座率": "71%" } },
        ],
      },
    },
  },

  // --- 搜索：概览+列表组合 ---
  {
    id: "search-composite",
    title: "概览 + 列表组合",
    category: "search",
    narrative: {
      opener: "帮你查了春节档的整体情况，先看核心数据再看具体排名。",
      insight: "今年春节档是近五年最火的一届，总票房和观影人次都创了新高。惊蛰无声的逆袭是最大看点，从预售第三一路冲到票房冠军。",
      mood: "enthusiastic",
      next_actions: [
        { label: "票房走势", query: "画个票房走势图" },
        { label: "和去年对比", query: "今年春节档和去年对比怎么样" },
        { label: "哪部值得看", query: "推荐一部最值得看的" },
      ],
    },
    component: {
      layout: "vertical",
      children: [
        {
          name: "MetricCard",
          props: {
            title: "2026 春节档概览",
            layout: "grid",
            items: [
              { id: "1", label: "总票房", value: "67.5", unit: "亿", change: "+18%", changeColor: "green" },
              { id: "2", label: "观影人次", value: "1.28", unit: "亿", change: "+12%", changeColor: "green" },
            ],
          },
        },
        {
          name: "DataList",
          props: {
            title: "票房前三",
            variant: "compact",
            items: [
              { id: "1", title: "惊蛰无声", icon: "🥇", value: "20.3亿", badge: "TOP1", badgeColor: "orange" },
              { id: "2", title: "飞驰人生 3", icon: "🥈", value: "15.1亿", badge: "TOP2", badgeColor: "blue" },
              { id: "3", title: "镖人", icon: "🥉", value: "13.8亿", badge: "TOP3", badgeColor: "green" },
            ],
          },
        },
      ],
    },
  },

  // --- 搜索：步骤指南 (StepCard numbered) ---
  {
    id: "search-steps",
    title: "步骤指南",
    category: "search",
    narrative: {
      opener: "帮你整理了护照办理的完整流程，其实挺简单的。",
      insight: "现在网上预约很方便，整个流程如果材料齐全的话，现场半小时就搞定。护照一般 7 个工作日能拿到，加急的话 5 个工作日，但要多交费。",
      mood: "caring",
      next_actions: [
        { label: "需要哪些材料", query: "办护照需要什么材料" },
        { label: "费用多少", query: "办护照要多少钱" },
        { label: "在线预约入口", query: "护照办理在线预约" },
      ],
    },
    component: {
      name: "StepCard",
      props: {
        title: "护照办理流程",
        variant: "numbered",
        steps: [
          { id: "1", title: "准备材料", description: "身份证原件、户口簿原件、近期 2 寸白底彩色照片 1 张", tip: "照片可以在出入境大厅现场拍摄，约 30 元" },
          { id: "2", title: "网上预约", description: "登录国家移民管理局官网或「移民局」APP，选择就近的出入境大厅，预约办理日期和时间段" },
          { id: "3", title: "现场办理", description: "按预约时间到出入境大厅，取号→提交材料→采集指纹→现场缴费（120元）", tip: "支持微信/支付宝/银行卡支付" },
          { id: "4", title: "等待制证", description: "普通办理 7 个工作日，加急 5 个工作日（需额外缴费）" },
          { id: "5", title: "领取护照", description: "到大厅领取或选择 EMS 邮寄到家", tip: "邮寄费约 22 元，建议选邮寄更省事" },
        ],
      },
    },
  },
  // --- 搜索：时间线 (StepCard timeline) ---
  {
    id: "search-timeline",
    title: "发展历程",
    category: "search",
    narrative: {
      opener: "帮你梳理了 iPhone 的重要发展节点。",
      insight: "从初代到现在快 20 年了，iPhone 每一代都在推动智能手机行业往前走。最大的几个跨越是视网膜屏幕、Face ID、和 Apple Silicon 芯片，每次都重新定义了行业标准。",
      mood: "analytical",
      next_actions: [
        { label: "最新款参数", query: "iPhone 17 Pro 参数配置" },
        { label: "销量数据", query: "iPhone 历年销量对比" },
        { label: "和安卓对比", query: "iPhone 和三星旗舰对比" },
      ],
    },
    component: {
      name: "StepCard",
      props: {
        title: "iPhone 发展历程",
        variant: "timeline",
        steps: [
          { id: "1", title: "2007 · iPhone 初代", description: "乔布斯发布初代 iPhone，重新发明了手机" },
          { id: "2", title: "2010 · iPhone 4", description: "引入视网膜屏幕和不锈钢中框，成为经典设计" },
          { id: "3", title: "2014 · iPhone 6", description: "首次推出大屏版本，销量创历史纪录" },
          { id: "4", title: "2017 · iPhone X", description: "全面屏 + Face ID，取消 Home 键" },
          { id: "5", title: "2020 · iPhone 12", description: "首款 5G iPhone，回归直角边框设计" },
          { id: "6", title: "2023 · iPhone 15 Pro", description: "钛金属机身 + USB-C + A17 Pro 芯片" },
          { id: "7", title: "2025 · iPhone 17", description: "首款搭载自研基带芯片的 iPhone" },
        ],
      },
    },
  },
  // --- 搜索：定义卡片 (QuoteCard definition) ---
  {
    id: "search-definition",
    title: "名词解释",
    category: "search",
    narrative: {
      opener: "帮你查了一下量子计算的定义。",
      insight: "简单来说，传统计算机用 0 和 1，量子计算机用量子比特可以同时是 0 和 1（叠加态），所以在特定问题上能指数级加速。但目前还在早期，离大规模商用还有距离。",
      mood: "analytical",
      next_actions: [
        { label: "有什么应用", query: "量子计算有哪些实际应用" },
        { label: "哪些公司在做", query: "量子计算领域的主要公司" },
        { label: "和经典计算区别", query: "量子计算和经典计算的区别" },
      ],
    },
    component: {
      name: "QuoteCard",
      props: {
        content: "量子计算（Quantum Computing）是一种利用量子力学原理（如叠加态和量子纠缠）进行信息处理的计算模式。与经典计算机使用比特（0 或 1）不同，量子计算机使用量子比特（qubit），可以同时处于多个状态的叠加，从而在特定问题上实现指数级的计算加速。",
        variant: "definition",
        source: "维基百科",
        sourceUrl: "https://zh.wikipedia.org/wiki/量子计算机",
      },
    },
  },
  // --- 搜索：名言 (QuoteCard quote) ---
  {
    id: "search-quote",
    title: "名人名言",
    category: "search",
    narrative: {
      opener: "这是乔布斯最经典的一句话。",
      insight: "这句话出自 2005 年斯坦福大学毕业典礼演讲，也是乔布斯一生哲学的浓缩。他鼓励年轻人保持对未知的好奇和对失败的勇气，不要被既有的成功束缚。",
      mood: "enthusiastic",
      next_actions: [
        { label: "演讲全文", query: "乔布斯斯坦福演讲全文" },
        { label: "更多名言", query: "乔布斯的经典名言" },
        { label: "乔布斯生平", query: "乔布斯的一生" },
      ],
    },
    component: {
      name: "QuoteCard",
      props: {
        content: "Stay hungry, stay foolish.",
        variant: "quote",
        author: "Steve Jobs",
        source: "Stanford Commencement Speech, 2005",
      },
    },
  },
  // --- 搜索：链接预览 (LinkPreview) ---
  {
    id: "search-links",
    title: "链接推荐",
    category: "search",
    narrative: {
      opener: "找到了几个不错的 Python 学习资源。",
      insight: "如果你是零基础，推荐先看官方教程把基础过一遍，然后去 Real Python 做实战项目。廖雪峰的教程是中文里最好的入门资料之一，讲解非常清晰。",
      mood: "enthusiastic",
      next_actions: [
        { label: "学习路线", query: "Python 学习路线图" },
        { label: "实战项目", query: "Python 入门实战项目推荐" },
        { label: "要学多久", query: "零基础学 Python 要多久" },
      ],
    },
    component: {
      name: "LinkPreview",
      props: {
        title: "Python 学习资源",
        items: [
          { id: "1", url: "https://docs.python.org/3/tutorial/", title: "Python 官方教程", description: "从零开始学 Python，由 Python 核心团队维护，权威且全面", siteName: "python.org", badge: "官方", badgeColor: "green" },
          { id: "2", url: "https://realpython.com/", title: "Real Python - Tutorials & Training", description: "高质量的 Python 教程、视频和实战项目，适合各个水平的开发者", siteName: "Real Python", badge: "推荐", badgeColor: "orange" },
          { id: "3", url: "https://www.liaoxuefeng.com/wiki/1016959663602400", title: "Python 教程 - 廖雪峰", description: "中文最好的 Python 入门教程之一，零基础友好，示例丰富", siteName: "廖雪峰的官方网站" },
        ],
      },
    },
  },

  // --- 组合：人物详情 + 代表作 (DetailPanel + DataList) ---
  {
    id: "composite-person",
    title: "人物百科",
    category: "composite",
    narrative: {
      opener: "帮你查了张艺谋导演的信息。",
      insight: "张艺谋是中国最具国际影响力的导演之一，从第五代导演的先锋到国家级大型活动总导演，他的职业生涯跨越了四十多年。今年的《惊蛰无声》让他再次证明了在商业片领域的号召力。",
      mood: "analytical",
      next_actions: [
        { label: "最新电影", query: "惊蛰无声怎么样" },
        { label: "获奖记录", query: "张艺谋获过哪些奖" },
        { label: "票房记录", query: "张艺谋票房最高的电影" },
      ],
    },
    component: {
      layout: "vertical" as const,
      children: [
        {
          name: "DetailPanel",
          props: {
            title: "张艺谋",
            subtitle: "导演 · 制片人 · 编剧",
            status: { text: "活跃", color: "green" },
            rating: { score: 9.2, label: "影史级导演" },
            sections: [
              { label: "出生", value: "1950年4月2日，陕西西安" },
              { label: "代表作", value: "红高粱、活着、英雄、满城尽带黄金甲" },
              { label: "荣誉", value: "柏林金熊奖、威尼斯金狮奖、奥斯卡提名" },
              { label: "近期作品", value: "惊蛰无声（2026）" },
            ],
          },
        },
        {
          name: "DataList",
          props: {
            title: "代表作品",
            variant: "media",
            items: [
              { id: "1", title: "惊蛰无声", value: "8.5分", valueColor: "orange", meta: ["2026", "谍战"], actionText: "详情" },
              { id: "2", title: "满江红", value: "7.0分", meta: ["2023", "悬疑"], actionText: "详情" },
              { id: "3", title: "悬崖之上", value: "7.6分", meta: ["2021", "谍战"], actionText: "详情" },
              { id: "4", title: "影", value: "7.2分", meta: ["2018", "武侠"], actionText: "详情" },
            ],
          },
        },
      ],
    },
  },
  // --- 组合：饼图 + 明细表 (Graph pie + DataTable) ---
  {
    id: "composite-market",
    title: "市场份额分析",
    category: "composite",
    narrative: {
      opener: "帮你整理了全球手机市场的最新份额数据。",
      insight: "苹果和三星加起来占了一半以上的市场，但中国品牌的增长势头很猛。小米和 OPPO 在东南亚和印度市场增长最快，华为在高端市场的回归也值得关注。",
      mood: "analytical",
      next_actions: [
        { label: "销量趋势", query: "手机品牌销量趋势图" },
        { label: "中国市场", query: "中国手机市场份额" },
        { label: "华为回归", query: "华为手机最新市场表现" },
      ],
    },
    component: {
      layout: "vertical" as const,
      children: [
        {
          name: "Graph",
          props: {
            title: "2025 全球智能手机市场份额",
            data: {
              type: "pie",
              labels: ["苹果", "三星", "小米", "OPPO", "华为", "其他"],
              datasets: [{ label: "市场份额", data: [27, 19, 14, 10, 8, 22] }],
            },
          },
        },
        {
          name: "DataTable",
          props: {
            title: "各品牌详细数据",
            columns: ["份额", "出货量（亿台）", "同比增长"],
            highlightBest: true,
            rows: [
              { id: "1", name: "苹果", highlight: true, values: { "份额": "27%", "出货量（亿台）": 2.35, "同比增长": "+3%" } },
              { id: "2", name: "三星", values: { "份额": "19%", "出货量（亿台）": 1.66, "同比增长": "-2%" } },
              { id: "3", name: "小米", values: { "份额": "14%", "出货量（亿台）": 1.22, "同比增长": "+15%" } },
              { id: "4", name: "OPPO", values: { "份额": "10%", "出货量（亿台）": 0.87, "同比增长": "+8%" } },
              { id: "5", name: "华为", values: { "份额": "8%", "出货量（亿台）": 0.7, "同比增长": "+52%" } },
            ],
          },
        },
      ],
    },
  },
  // --- 组合：天气 + 建议 (WeatherCard + DataList) ---
  {
    id: "composite-weather-advice",
    title: "天气 + 出行建议",
    category: "composite",
    narrative: {
      opener: "帮你看了明天的天气，顺便给你几个出行建议。",
      insight: "明天天气还不错，适合户外活动。不过紫外线偏强，防晒要做好。气温昼夜温差比较大，早晚出门建议带件外套。",
      mood: "caring",
      next_actions: [
        { label: "后天天气", query: "后天天气怎么样" },
        { label: "周末活动", query: "周末有什么好去处" },
        { label: "防晒推荐", query: "防晒霜推荐" },
      ],
    },
    component: {
      layout: "vertical" as const,
      children: [
        {
          name: "WeatherCard",
          props: {
            city: "北京",
            condition: "partly_cloudy",
            temperature: 22,
            feelsLike: 20,
            high: 25,
            low: 13,
            humidity: 40,
            wind: "南风 2级",
            uv: "强",
            aqi: { value: 65, label: "良" },
            forecast: [
              { day: "明天", condition: "partly_cloudy", high: 25, low: 13 },
              { day: "后天", condition: "sunny", high: 27, low: 14 },
              { day: "周六", condition: "sunny", high: 28, low: 15 },
            ],
          },
        },
        {
          name: "DataList",
          props: {
            title: "出行建议",
            variant: "compact",
            items: [
              { id: "1", title: "穿衣建议", icon: "👕", description: "白天短袖+薄外套，早晚加一件长袖" },
              { id: "2", title: "防晒提醒", icon: "🧴", description: "紫外线强，建议涂 SPF30+ 防晒霜，戴帽子" },
              { id: "3", title: "运动建议", icon: "🏃", description: "适合户外运动，建议避开中午 12-14 点" },
              { id: "4", title: "驾车提示", icon: "🚗", description: "能见度良好，路况正常" },
            ],
          },
        },
      ],
    },
  },
  // --- 组合：MetricCard list + sparkline (股市行情) ---
  {
    id: "composite-stock",
    title: "股市行情",
    category: "composite",
    narrative: {
      opener: "帮你看了今天 A 股的主要指数表现。",
      insight: "今天大盘整体偏强，创业板涨幅最大，主要是新能源和半导体板块拉动。北向资金净流入超 80 亿，说明外资看好后市。不过成交量略有萎缩，追高要谨慎。",
      mood: "analytical",
      next_actions: [
        { label: "板块涨幅", query: "今天哪些板块涨幅最大" },
        { label: "北向资金", query: "今天北向资金流向" },
        { label: "明日预测", query: "明天大盘走势预测" },
      ],
    },
    component: {
      name: "MetricCard",
      props: {
        title: "今日 A 股行情",
        layout: "list",
        items: [
          { id: "1", label: "上证指数", sublabel: "000001.SH", value: "3,456.78", change: "+1.23%", changeColor: "red", sparkline: [3380, 3400, 3420, 3410, 3440, 3450, 3457] },
          { id: "2", label: "深证成指", sublabel: "399001.SZ", value: "11,234.56", change: "+1.56%", changeColor: "red", sparkline: [10900, 10980, 11050, 11020, 11100, 11180, 11235] },
          { id: "3", label: "创业板指", sublabel: "399006.SZ", value: "2,345.67", change: "+2.18%", changeColor: "red", sparkline: [2250, 2270, 2290, 2280, 2310, 2330, 2346] },
          { id: "4", label: "科创50", sublabel: "000688.SH", value: "987.65", change: "-0.32%", changeColor: "green", sparkline: [995, 992, 988, 990, 985, 988, 988] },
        ],
      },
    },
  },

  // ========== 天气 ==========
  {
    id: "weather-current",
    title: "当前天气",
    category: "weather",
    narrative: {
      opener: "帮你查了北京现在的天气，今天整体还不错，适合出门。",
      insight: "今天白天晴转多云，气温比较舒适。不过湿度偏低，建议多补水。紫外线中等偏强，出门记得防晒。晚上温度会降到 12 度左右，带件薄外套比较稳。",
      mood: "caring",
      next_actions: [
        { label: "未来一周天气", query: "北京未来一周天气怎么样" },
        { label: "适合穿什么", query: "今天北京穿什么衣服合适" },
        { label: "空气质量详情", query: "北京今天空气质量怎么样" },
      ],
    },
    component: {
      name: "WeatherCard",
      props: {
        city: "北京",
        condition: "sunny",
        temperature: 24,
        feelsLike: 22,
        high: 26,
        low: 12,
        humidity: 35,
        wind: "北风 3级",
        uv: "中等",
        aqi: { value: 58, label: "良" },
        updatedAt: "14:30",
        forecast: [
          { day: "今天", condition: "sunny", high: 26, low: 12 },
          { day: "明天", condition: "partly_cloudy", high: 24, low: 11 },
          { day: "周六", condition: "cloudy", high: 20, low: 9 },
          { day: "周日", condition: "rain", high: 16, low: 8 },
          { day: "周一", condition: "rain", high: 14, low: 7 },
          { day: "周二", condition: "partly_cloudy", high: 18, low: 8 },
          { day: "周三", condition: "sunny", high: 22, low: 10 },
        ],
      },
    },
  },
  {
    id: "weather-rain",
    title: "雨天天气",
    category: "weather",
    narrative: {
      opener: "上海今天下雨了，出门记得带伞。",
      insight: "今天全天有中雨，下午可能会转大雨，气温也比昨天低了不少。明天雨会小一些，后天开始转阴到多云，周末有望放晴。如果有户外安排建议推迟到周末。",
      mood: "caring",
      next_actions: [
        { label: "什么时候停雨", query: "上海这场雨什么时候停" },
        { label: "周末天气", query: "上海这周末天气怎么样" },
        { label: "附近室内去处", query: "上海下雨天有什么好去处" },
      ],
    },
    component: {
      name: "WeatherCard",
      props: {
        city: "上海",
        condition: "heavy_rain",
        temperature: 15,
        feelsLike: 12,
        high: 17,
        low: 13,
        humidity: 92,
        wind: "东南风 4级",
        uv: "很弱",
        aqi: { value: 42, label: "优" },
        updatedAt: "10:15",
        forecast: [
          { day: "今天", condition: "heavy_rain", high: 17, low: 13 },
          { day: "明天", condition: "rain", high: 18, low: 14 },
          { day: "后天", condition: "cloudy", high: 20, low: 14 },
          { day: "周六", condition: "partly_cloudy", high: 23, low: 15 },
          { day: "周日", condition: "sunny", high: 25, low: 16 },
        ],
      },
    },
  },
  {
    id: "weather-snow",
    title: "雪天天气",
    category: "weather",
    narrative: {
      opener: "哈尔滨现在正在下雪，给你看看天气情况。",
      insight: "今天中雪，路面可能比较滑，出行注意安全。气温零下十几度，一定要穿厚实。好消息是明天雪停之后很适合去看冰雕，阳光配雪景会很漂亮。",
      mood: "caring",
      next_actions: [
        { label: "路况怎么样", query: "哈尔滨今天路况怎么样" },
        { label: "冰雪大世界开放吗", query: "哈尔滨冰雪大世界今天开放吗" },
        { label: "保暖建议", query: "零下15度穿什么" },
      ],
    },
    component: {
      name: "WeatherCard",
      props: {
        city: "哈尔滨",
        condition: "snow",
        temperature: -12,
        feelsLike: -18,
        high: -8,
        low: -18,
        humidity: 78,
        wind: "西北风 5级",
        uv: "很弱",
        aqi: { value: 35, label: "优" },
        updatedAt: "09:00",
        forecast: [
          { day: "今天", condition: "snow", high: -8, low: -18 },
          { day: "明天", condition: "cloudy", high: -6, low: -16 },
          { day: "后天", condition: "sunny", high: -4, low: -15 },
          { day: "周六", condition: "sunny", high: -2, low: -14 },
          { day: "周日", condition: "partly_cloudy", high: -3, low: -15 },
        ],
      },
    },
  },
  {
    id: "weather-haze",
    title: "雾霾天气",
    category: "weather",
    narrative: {
      opener: "今天空气质量不太好，有霾，给你看看详细情况。",
      insight: "今天 AQI 到了 186，属于中度污染，敏感人群最好减少户外活动。建议出门戴 N95 口罩，家里可以开空气净化器。明天会好一些，冷空气来了能把霾吹散。",
      mood: "caring",
      next_actions: [
        { label: "明天会好吗", query: "明天空气质量能好转吗" },
        { label: "口罩推荐", query: "防雾霾口罩哪个好" },
        { label: "净化器推荐", query: "空气净化器推荐" },
      ],
    },
    component: {
      name: "WeatherCard",
      props: {
        city: "石家庄",
        condition: "haze",
        temperature: 18,
        feelsLike: 18,
        high: 20,
        low: 10,
        humidity: 65,
        wind: "微风",
        uv: "弱",
        aqi: { value: 186, label: "中度污染", color: "中度" },
        updatedAt: "11:20",
        forecast: [
          { day: "今天", condition: "haze", high: 20, low: 10 },
          { day: "明天", condition: "windy", high: 16, low: 6 },
          { day: "后天", condition: "sunny", high: 18, low: 5 },
          { day: "周六", condition: "sunny", high: 20, low: 7 },
          { day: "周日", condition: "partly_cloudy", high: 19, low: 8 },
        ],
      },
    },
  },

  // ========== 高德地图 ==========
  {
    id: "amap-poi",
    title: "附近美食",
    category: "amap",
    narrative: {
      opener: "国贸附近好吃的不少，帮你按评分和距离整理了一下。",
      insight: "大董和海底捞都很近，大董偏高端适合请客，海底捞性价比高但经常要排队。如果想吃地道北京菜，局气的创意菜不错，适合带外地朋友尝鲜。",
      mood: "caring",
      next_actions: [
        { label: "导航去大董", query: "帮我导航到大董烤鸭国贸店" },
        { label: "看海底捞评价", query: "海底捞国贸店评价怎么样" },
        { label: "换个菜系", query: "国贸附近有什么好吃的日料" },
      ],
    },
    component: {
      name: "POIList",
      props: {
        title: "国贸附近美食推荐",
        items: [
          { id: "1", name: "海底捞火锅（国贸店）", category: "火锅", address: "朝阳区建国门外大街1号国贸商城B1层", distance: "850m", distanceMeters: 850, rating: 4.6, ratingCount: 3280, priceLevel: "¥¥¥", openStatus: "open", openTime: "10:00-02:00", phone: "010-65051234", tags: ["火锅", "服务好", "可排队"] },
          { id: "2", name: "大董烤鸭（国贸店）", category: "北京菜", address: "朝阳区建国门外大街1号国贸大厦A座5层", distance: "500m", distanceMeters: 500, rating: 4.7, ratingCount: 2100, priceLevel: "¥¥¥¥", openStatus: "open", openTime: "11:30-14:00 17:00-22:00", tags: ["烤鸭", "高端", "意境菜"] },
          { id: "3", name: "局气（三里屯店）", category: "北京菜", address: "朝阳区三里屯路19号三里屯太古里南区", distance: "2.1km", distanceMeters: 2100, rating: 4.5, ratingCount: 1560, priceLevel: "¥¥", openStatus: "open", openTime: "11:00-22:00", tags: ["北京菜", "环境好", "创意菜"] },
          { id: "4", name: "全聚德烤鸭店（前门店）", category: "北京菜", address: "东城区前门大街30号", distance: "3.2km", distanceMeters: 3200, rating: 4.3, ratingCount: 8920, priceLevel: "¥¥¥", openStatus: "open", openTime: "11:00-21:30", phone: "010-67011379", tags: ["烤鸭", "老字号", "游客必去"] },
          { id: "5", name: "庆丰包子铺（东单店）", category: "小吃快餐", address: "东城区东单北大街3号", distance: "1.8km", distanceMeters: 1800, rating: 4.1, ratingCount: 5600, priceLevel: "¥", openStatus: "open", tags: ["包子", "老字号", "快餐"] },
        ],
      },
    },
  },
  {
    id: "amap-route",
    title: "驾车路线",
    category: "amap",
    narrative: {
      opener: "帮你规划了国贸到首都机场的路线，有三条可以选。",
      insight: "推荐走第一条，虽然高速费 15 块但最快最稳。第二条避开了东三环拥堵但绕路。第三条不走高速免费但要 1 小时 10 分，不赶时间可以考虑。",
      mood: "analytical",
      next_actions: [
        { label: "开始导航", query: "帮我导航到首都机场" },
        { label: "查路况", query: "现在三环堵不堵" },
        { label: "打车要多少钱", query: "国贸打车到首都机场多少钱" },
      ],
    },
    component: {
      layout: "vertical",
      children: [
        {
          name: "MetricCard",
          props: {
            title: "国贸 → 首都机场 T3",
            layout: "grid",
            items: [
              { id: "1", label: "最快路线", value: "45", unit: "分钟" },
              { id: "2", label: "距离", value: "28.5", unit: "km" },
              { id: "3", label: "高速费", value: "15", unit: "元" },
            ],
          },
        },
        {
          name: "TripCard",
          props: {
            id: "route-compare",
            type: "drive",
            from: { name: "北京市朝阳区国贸" },
            to: { name: "北京首都国际机场 T3" },
            options: [
              { id: "1", type: "drive", from: { name: "国贸" }, to: { name: "首都机场 T3" }, duration: "45分钟", distance: "28.5km", tags: ["推荐路线", "高速优先"], price: "¥15" },
              { id: "2", type: "drive", from: { name: "国贸" }, to: { name: "首都机场 T3" }, duration: "55分钟", distance: "32.1km", tags: ["避开拥堵", "少收费"] },
              { id: "3", type: "drive", from: { name: "国贸" }, to: { name: "首都机场 T3" }, duration: "1小时10分", distance: "26.8km", tags: ["不走高速", "免费路线"] },
            ],
            actionText: "开始导航",
          },
        },
      ],
    },
  },

  // ========== 12306 ==========
  {
    id: "12306-trains",
    title: "车次查询",
    category: "12306",
    narrative: {
      opener: "帮你查了明天北京到上海的高铁，整理了几趟合适的。",
      insight: "G5 最快只要 4 小时 36 分但要候补，不太稳。建议坐 G101，早上 6:43 出发中午就到了，二等座有票。如果不想起太早，G107 也行就是多花 1 个多小时。",
      mood: "analytical",
      next_actions: [
        { label: "对比车次", query: "帮我对比这几趟高铁的详细信息" },
        { label: "G101 详情", query: "G101 这趟车的详细信息" },
        { label: "换个日期", query: "后天的车次有哪些" },
      ],
    },
    component: {
      name: "TripCard",
      props: {
        id: "trains",
        type: "train",
        from: { name: "北京南站" },
        to: { name: "上海虹桥站" },
        options: [
          { id: "G101", type: "train", carrier: "G101", from: { name: "北京南站", time: "06:43" }, to: { name: "上海虹桥站", time: "12:13" }, duration: "5小时30分", price: "¥553", tags: ["二等座 有票", "一等座 3张"], status: "有票", statusColor: "green" },
          { id: "G5", type: "train", carrier: "G5", from: { name: "北京南站", time: "07:00" }, to: { name: "上海虹桥站", time: "11:36" }, duration: "4小时36分", price: "¥553", tags: ["二等座 候补", "一等座 无"], status: "候补", statusColor: "orange" },
          { id: "G107", type: "train", carrier: "G107", from: { name: "北京南站", time: "07:36" }, to: { name: "上海虹桥站", time: "13:28" }, duration: "5小时52分", price: "¥553", tags: ["二等座 有票", "一等座 有票"], status: "有票", statusColor: "green" },
          { id: "G411", type: "train", carrier: "G411", from: { name: "北京南站", time: "08:05" }, to: { name: "上海虹桥站", time: "14:15" }, duration: "6小时10分", price: "¥553", tags: ["二等座 12张", "商务座 2张"], status: "有票", statusColor: "green" },
        ],
        actionText: "查看详情",
      },
    },
  },
  {
    id: "12306-compare",
    title: "车次对比",
    category: "12306",
    narrative: {
      opener: "帮你把这几趟车的关键信息做了个对比，一目了然。",
      insight: "G5 最快但候补风险大，G101 是综合最优选择——出发不算太早、有票、时间也合理。如果想坐商务座，只有 G411 还有 2 张。",
      mood: "analytical",
      next_actions: [
        { label: "买 G101", query: "我要买 G101 的票" },
        { label: "查商务座", query: "哪趟车还有商务座" },
        { label: "看其他日期", query: "换到后天再查一下" },
      ],
    },
    component: {
      name: "DataTable",
      props: {
        title: "北京南 → 上海虹桥 车次对比",
        columns: ["票价", "历时", "二等座", "一等座"],
        rows: [
          { id: "G5", name: "G5", highlight: true, values: { "票价": "¥553", "历时": "4h36m", "二等座": "候补", "一等座": "无" } },
          { id: "G101", name: "G101", values: { "票价": "¥553", "历时": "5h30m", "二等座": "有票", "一等座": "3张" } },
          { id: "G107", name: "G107", values: { "票价": "¥553", "历时": "5h52m", "二等座": "有票", "一等座": "有票" } },
        ],
      },
    },
  },

  // ========== 组合：旅行规划 ==========
  {
    id: "composite-travel",
    title: "旅行规划",
    category: "composite",
    narrative: {
      opener: "故宫附近的景点帮你查好了，顺便规划了过去的路线。",
      insight: "故宫、景山、北海这三个紧挨着，一天可以全逛完。建议先去故宫（早点去人少），出来后爬景山俯瞰全景，最后逛北海公园休息一下。从国贸坐 1 号线半小时就到。",
      mood: "enthusiastic",
      next_actions: [
        { label: "故宫门票", query: "故宫门票怎么买" },
        { label: "一日游路线", query: "帮我规划一个故宫周边一日游路线" },
        { label: "附近吃饭", query: "故宫附近有什么好吃的" },
      ],
    },
    component: {
      layout: "vertical",
      children: [
        {
          name: "POIList",
          props: {
            title: "故宫附近景点",
            items: [
              { id: "1", name: "故宫博物院", category: "景点", distance: "0m", distanceMeters: 0, rating: 4.8, ratingCount: 52000, openStatus: "open", openTime: "08:30-17:00", tags: ["5A景区", "世界遗产"] },
              { id: "2", name: "景山公园", category: "景点", distance: "500m", distanceMeters: 500, rating: 4.6, ratingCount: 8200, openStatus: "open", tags: ["公园", "俯瞰故宫"] },
              { id: "3", name: "北海公园", category: "景点", distance: "1.2km", distanceMeters: 1200, rating: 4.5, ratingCount: 6500, openStatus: "open", tags: ["公园", "白塔"] },
            ],
          },
        },
        {
          name: "TripCard",
          props: {
            id: "to-gugong",
            type: "transit",
            from: { name: "国贸" },
            to: { name: "故宫博物院" },
            duration: "35分钟",
            distance: "6.8km",
            tags: ["地铁1号线", "天安门东站下"],
            actionText: "查看路线",
          },
        },
      ],
    },
  },
];

/* ================================================================
   Mood styles
   ================================================================ */

const MOOD_STYLES: Record<string, { border: string; accent: string }> = {
  enthusiastic: { border: "border-l-orange-500", accent: "text-orange-600" },
  analytical: { border: "border-l-blue-500", accent: "text-blue-600" },
  caring: { border: "border-l-emerald-500", accent: "text-emerald-600" },
  playful: { border: "border-l-purple-500", accent: "text-purple-600" },
  neutral: { border: "border-l-transparent", accent: "text-neutral-500" },
};

const CATEGORY_CONFIG: Record<string, { label: string; color: string }> = {
  search: { label: "通用搜索", color: "bg-blue-50 text-blue-600 border-blue-200" },
  weather: { label: "天气", color: "bg-amber-50 text-amber-600 border-amber-200" },
  amap: { label: "高德地图", color: "bg-green-50 text-green-600 border-green-200" },
  "12306": { label: "12306", color: "bg-orange-50 text-orange-600 border-orange-200" },
  composite: { label: "组合场景", color: "bg-purple-50 text-purple-600 border-purple-200" },
};

/* ================================================================
   NarrativePreview — mimics real chat narrative flow
   ================================================================ */

function NarrativePreview({
  scenario,
  onActionChip,
}: {
  scenario: MockScenario;
  onActionChip: (query: string) => void;
}) {
  const { narrative, component } = scenario;
  const moodStyle = MOOD_STYLES[narrative.mood] || MOOD_STYLES.neutral;

  return (
    <div className={`border-l-[3px] pl-4 ${moodStyle.border}`}>
      {/* Opener */}
      <p className="text-[15px] font-normal text-neutral-900 leading-relaxed pb-3.5">
        {narrative.opener}
      </p>

      {/* Component */}
      <div className="pb-3.5">
        <ComponentRenderer data={component} />
      </div>

      {/* Insight */}
      <p className="text-[14px] font-light text-neutral-600 leading-relaxed pb-4">
        {narrative.insight}
      </p>

      {/* 猜你想问 */}
      {narrative.next_actions.length > 0 && (
        <div className="flex flex-col gap-0 pt-1">
          <span className="text-[12px] font-medium text-neutral-400 mb-2 tracking-wide">
            猜你想问
          </span>
          {narrative.next_actions.map((action, i) => (
            <button
              key={i}
              className="flex items-center gap-2.5 py-2.5 border-b border-gray-100 last:border-b-0 text-left text-[14px] text-neutral-600 hover:text-neutral-900 transition-colors group"
              onClick={() => onActionChip(action.query)}
            >
              <Search className="w-4 h-4 text-neutral-300 group-hover:text-orange-400 transition-colors flex-shrink-0" />
              <span>{action.query}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ================================================================
   Page
   ================================================================ */

const ACTION_LOG_MAX = 20;

export default function TestComponentsPage() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [actionLog, setActionLog] = useState<
    { time: string; text: string }[]
  >([]);

  const handleAction = useCallback((action: ComponentAction) => {
    const time = new Date().toLocaleTimeString();
    const text = action.type === "action_chip"
      ? `搜索: ${action.payload.query}`
      : `${action.type} → ${action.componentName} ${JSON.stringify(action.payload)}`;
    setActionLog((prev) => [{ time, text }, ...prev].slice(0, ACTION_LOG_MAX));
  }, []);

  const handleActionChip = useCallback((query: string) => {
    const time = new Date().toLocaleTimeString();
    setActionLog((prev) => [{ time, text: `猜你想问: ${query}` }, ...prev].slice(0, ACTION_LOG_MAX));
  }, []);

  const filtered = activeCategory
    ? SCENARIOS.filter((s) => s.category === activeCategory)
    : SCENARIOS;

  return (
    <ComponentActionProvider onAction={handleAction}>
      <div className="min-h-screen bg-white">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 py-3">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-3">
              <Link
                href="/chat"
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <ChevronLeft size={20} />
              </Link>
              <div>
                <h1 className="text-lg font-medium text-gray-900">
                  GenUI 场景预览
                </h1>
                <p className="text-xs text-gray-400">
                  模拟真实对话体验 · {SCENARIOS.length} 个场景
                </p>
              </div>
            </div>

            {/* Category filter */}
            <div className="flex items-center gap-2 mt-3 overflow-x-auto pb-1">
              <button
                onClick={() => setActiveCategory(null)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap border ${
                  activeCategory === null
                    ? "bg-neutral-900 text-white border-neutral-900"
                    : "bg-white text-neutral-500 border-gray-200 hover:bg-gray-50"
                }`}
              >
                全部
              </button>
              {Object.entries(CATEGORY_CONFIG).map(([key, config]) => (
                <button
                  key={key}
                  onClick={() => setActiveCategory(activeCategory === key ? null : key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap border ${
                    activeCategory === key
                      ? config.color
                      : "bg-white text-neutral-500 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {config.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-2xl mx-auto px-4 py-6">
          {/* Action Log */}
          {actionLog.length > 0 && (
            <div className="mb-6 bg-gray-50 rounded-2xl border border-gray-100 overflow-hidden">
              <div className="px-4 py-2.5 border-b border-gray-100 flex items-center justify-between">
                <span className="text-xs font-medium text-gray-500">交互日志</span>
                <button
                  onClick={() => setActionLog([])}
                  className="text-[11px] text-gray-400 hover:text-gray-600"
                >
                  清空
                </button>
              </div>
              <div className="max-h-28 overflow-y-auto">
                {actionLog.map((log, i) => (
                  <div key={i} className="px-4 py-1.5 text-xs border-b border-gray-50 last:border-0">
                    <span className="text-gray-400 font-mono">{log.time}</span>{" "}
                    <span className="text-neutral-700">{log.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Scenarios */}
          <div className="flex flex-col">
            {filtered.map((scenario, idx) => {
              const catConfig = CATEGORY_CONFIG[scenario.category];
              return (
                <div key={scenario.id}>
                  {/* Separator */}
                  {idx > 0 && (
                    <div className="my-8 flex items-center gap-3">
                      <div className="flex-1 h-px bg-gray-200" />
                      <span className="text-[11px] text-gray-300 font-light">场景 {idx + 1}</span>
                      <div className="flex-1 h-px bg-gray-200" />
                    </div>
                  )}

                  {/* Scene label */}
                  <div className="flex items-center gap-2 mb-4">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-medium border ${catConfig.color}`}>
                      {catConfig.label}
                    </span>
                    <span className="text-sm text-neutral-500 font-medium">{scenario.title}</span>
                  </div>

                  {/* Narrative flow */}
                  <NarrativePreview
                    scenario={scenario}
                    onActionChip={handleActionChip}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </ComponentActionProvider>
  );
}
