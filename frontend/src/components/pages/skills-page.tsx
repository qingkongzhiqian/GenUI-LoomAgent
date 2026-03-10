"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useT } from "@/i18n";
import styles from "./skills-page.module.css";

type SkillNode = {
  id: string;
  name: string;
  description: string;
  example: string;
  cost: number;
  prereq: string[];
  defaultEnabled?: boolean;
  x: number;
  y: number;
};

type SkillCategory = {
  id: string;
  label: string;
  nodes: SkillNode[];
};

const categories: SkillCategory[] = [
  {
    id: "foundation",
    label: "Foundation",
    nodes: [
      {
        id: "foundation-core",
        name: "核心感知",
        description: "语义与上下文理解",
        example: "长对话摘要",
        cost: 0,
        prereq: [],
        defaultEnabled: true,
        x: 2,
        y: 0,
      },
      {
        id: "foundation-stamina",
        name: "信息耐受",
        description: "长文本压缩与提炼",
        example: "百页摘要",
        cost: 8,
        prereq: ["foundation-core"],
        x: 0,
        y: 1,
      },
      {
        id: "foundation-focus",
        name: "聚焦选择",
        description: "快速锁定关键线索",
        example: "任务关键点",
        cost: 8,
        prereq: ["foundation-core"],
        x: 2,
        y: 1,
      },
      {
        id: "foundation-memory",
        name: "情境记忆",
        description: "跨对话记忆关键信息",
        example: "长期偏好",
        cost: 10,
        prereq: ["foundation-core"],
        x: 2,
        y: 2,
      },
      {
        id: "foundation-planning",
        name: "结构规划",
        description: "把目标拆成路径",
        example: "项目计划",
        cost: 12,
        prereq: ["foundation-memory"],
        x: 2,
        y: 3,
      },
    ],
  },
  {
    id: "strategies",
    label: "Strategies",
    nodes: [
      {
        id: "strategy-core",
        name: "策略骨架",
        description: "建立决策框架",
        example: "方案评估",
        cost: 0,
        prereq: [],
        defaultEnabled: true,
        x: 2,
        y: 0,
      },
      {
        id: "strategy-budget",
        name: "预算管理",
        description: "把开销变清晰结构",
        example: "本月支出",
        cost: 10,
        prereq: ["strategy-core"],
        x: 0,
        y: 1,
      },
      {
        id: "strategy-compare",
        name: "对比分析",
        description: "快速看出关键差异",
        example: "产品对比",
        cost: 10,
        prereq: ["strategy-core"],
        x: 2,
        y: 1,
      },
      {
        id: "strategy-checklist",
        name: "清单整理",
        description: "把想法变成清晰清单",
        example: "旅行准备",
        cost: 12,
        prereq: ["strategy-budget"],
        x: 0,
        y: 2,
      },
      {
        id: "strategy-review",
        name: "复盘归因",
        description: "总结问题与路径",
        example: "复盘报告",
        cost: 14,
        prereq: ["strategy-compare"],
        x: 2,
        y: 2,
      },
    ],
  },
  {
    id: "operations",
    label: "Operations",
    nodes: [
      {
        id: "operation-core",
        name: "执行节奏",
        description: "任务节奏与提醒",
        example: "周计划",
        cost: 0,
        prereq: [],
        defaultEnabled: true,
        x: 2,
        y: 0,
      },
      {
        id: "operation-meeting",
        name: "会议记录",
        description: "提炼重点与待办",
        example: "会议纪要",
        cost: 12,
        prereq: ["operation-core"],
        x: 0,
        y: 1,
      },
      {
        id: "operation-archive",
        name: "资料归档",
        description: "让信息可检索",
        example: "项目资料",
        cost: 12,
        prereq: ["operation-core"],
        x: 2,
        y: 1,
      },
      {
        id: "operation-itinerary",
        name: "行程总结",
        description: "行程自动整理",
        example: "周末旅行",
        cost: 10,
        prereq: ["operation-core"],
        x: 2,
        y: 2,
      },
      {
        id: "operation-automation",
        name: "流程自动化",
        description: "把重复任务交给系统",
        example: "每周报告",
        cost: 16,
        prereq: ["operation-meeting", "operation-archive"],
        x: 2,
        y: 3,
      },
    ],
  },
  {
    id: "insights",
    label: "Insights",
    nodes: [
      {
        id: "insight-core",
        name: "洞察核心",
        description: "发现关系与趋势",
        example: "增长因素",
        cost: 0,
        prereq: [],
        defaultEnabled: true,
        x: 2,
        y: 0,
      },
      {
        id: "insight-market",
        name: "市场感知",
        description: "扫描趋势与热点",
        example: "行业动态",
        cost: 10,
        prereq: ["insight-core"],
        x: 0,
        y: 1,
      },
      {
        id: "insight-signal",
        name: "信号捕捉",
        description: "过滤噪音抓核心",
        example: "用户反馈",
        cost: 12,
        prereq: ["insight-core"],
        x: 2,
        y: 1,
      },
      {
        id: "insight-model",
        name: "模型推演",
        description: "推演方案影响",
        example: "策略推演",
        cost: 14,
        prereq: ["insight-signal"],
        x: 2,
        y: 2,
      },
      {
        id: "insight-summary",
        name: "结论提炼",
        description: "压缩为可执行结论",
        example: "要点总结",
        cost: 12,
        prereq: ["insight-market"],
        x: 0,
        y: 2,
      },
    ],
  },
  {
    id: "automation",
    label: "Transformations",
    nodes: [
      {
        id: "transform-core",
        name: "变形核心",
        description: "把语言变成行动",
        example: "批量生成",
        cost: 0,
        prereq: [],
        defaultEnabled: true,
        x: 2,
        y: 0,
      },
      {
        id: "transform-template",
        name: "模板扩展",
        description: "统一输出格式",
        example: "标准模板",
        cost: 10,
        prereq: ["transform-core"],
        x: 0,
        y: 1,
      },
      {
        id: "transform-agent",
        name: "行动代理",
        description: "任务分解与执行",
        example: "行动计划",
        cost: 14,
        prereq: ["transform-core"],
        x: 2,
        y: 1,
      },
      {
        id: "transform-chain",
        name: "链路编排",
        description: "多步任务串联",
        example: "全流程自动化",
        cost: 16,
        prereq: ["transform-template"],
        x: 0,
        y: 2,
      },
      {
        id: "transform-aura",
        name: "增强输出",
        description: "提升表达与质感",
        example: "高质感文案",
        cost: 12,
        prereq: ["transform-agent"],
        x: 2,
        y: 2,
      },
    ],
  },
];

interface SkillsPageProps {
  userLevel?: number;
  skillPoints?: number;
}

export function SkillsPage({ userLevel = 12, skillPoints = 50 }: SkillsPageProps) {
  const t = useT();
  const [activeCategoryId, setActiveCategoryId] = useState(categories[0].id);
  const activeCategory = useMemo(
    () => categories.find((category) => category.id === activeCategoryId) ?? categories[0],
    [activeCategoryId]
  );
  const [enabledByCategory, setEnabledByCategory] = useState<Record<string, string[]>>(() => {
    const initial: Record<string, string[]> = {};
    categories.forEach((category) => {
      initial[category.id] = category.nodes.filter((node) => node.defaultEnabled).map((node) => node.id);
    });
    return initial;
  });
  const [selectedByCategory, setSelectedByCategory] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    categories.forEach((category) => {
      initial[category.id] = category.nodes[0]?.id ?? "";
    });
    return initial;
  });

  const enabledNodes = useMemo(
    () => new Set(enabledByCategory[activeCategory.id] ?? []),
    [activeCategory.id, enabledByCategory]
  );
  const selectedNode = useMemo(
    () => activeCategory.nodes.find((node) => node.id === selectedByCategory[activeCategory.id]) ?? activeCategory.nodes[0],
    [activeCategory, selectedByCategory]
  );

  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth : 1024,
  );

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isMobile = viewportWidth <= 640;
  const unitY = isMobile ? 130 : 150;
  const nodeSize = isMobile ? 78 : 90;
  const _maxX = 2;
  const maxY = Math.max(...activeCategory.nodes.map((node) => node.y));
  const svgWidth = isMobile ? 720 : 900;
  const canvasHeight = (maxY + 1) * unitY + unitY;

  const dependentsMap = useMemo(() => {
    const map = new Map<string, string[]>();
    activeCategory.nodes.forEach((node) => {
      node.prereq.forEach((parent) => {
        const existing = map.get(parent) ?? [];
        map.set(parent, [...existing, node.id]);
      });
    });
    return map;
  }, [activeCategory]);

  const spentPoints = useMemo(() => {
    return activeCategory.nodes.reduce((sum, node) => {
      if (!enabledNodes.has(node.id)) return sum;
      return sum + node.cost;
    }, 0);
  }, [activeCategory, enabledNodes]);

  const remainingPoints = Math.max(skillPoints - spentPoints, 0);
  const getRemainingPoints = (enabled: Set<string>) => {
    const spent = activeCategory.nodes.reduce((sum, node) => {
      if (!enabled.has(node.id)) return sum;
      return sum + node.cost;
    }, 0);
    return Math.max(skillPoints - spent, 0);
  };

  const isPrereqMet = (node: SkillNode, enabled: Set<string>) =>
    node.prereq.every((id) => enabled.has(id));

  const hasEnabledDependents = (nodeId: string, enabled: Set<string>) =>
    (dependentsMap.get(nodeId) ?? []).some((childId) => enabled.has(childId));

  const getNodeState = (node: SkillNode, enabled: Set<string>) => {
    const isEnabled = enabled.has(node.id);
    const prereqMet = isPrereqMet(node, enabled);
    const isBlocked = !prereqMet || (!isEnabled && node.cost > remainingPoints);
    const canDisable = isEnabled && !node.defaultEnabled && !hasEnabledDependents(node.id, enabled);
    const canEnable = !isEnabled && prereqMet && node.cost <= remainingPoints;
    const status = node.defaultEnabled
      ? t.skills.corePerception
      : isEnabled
        ? canDisable
          ? t.skills.lit
          : t.skills.dependent
        : !prereqMet
          ? t.skills.locked
          : node.cost > remainingPoints
            ? t.skills.insufficientPoints
            : t.skills.canLight;
    return { isEnabled, prereqMet, isBlocked, canDisable, canEnable, status };
  };

  const getSvgX = (x: number) => {
    if (x === 0) return svgWidth * 0.25;
    if (x === 1) return svgWidth * 0.5;
    return svgWidth * 0.75;
  };

  const getPercentX = (x: number) => {
    if (x === 0) return "25%";
    if (x === 1) return "50%";
    return "75%";
  };

  const handleToggle = (node: SkillNode) => {
    setEnabledByCategory((prev) => {
      const current = new Set(prev[activeCategory.id] ?? []);
      const prereqMet = isPrereqMet(node, current);
      const canDisable = !node.defaultEnabled && !hasEnabledDependents(node.id, current);
      const canEnable = prereqMet && node.cost <= getRemainingPoints(current);

      if (current.has(node.id)) {
        if (!canDisable) return prev;
        current.delete(node.id);
        return { ...prev, [activeCategory.id]: Array.from(current) };
      }

      if (!canEnable) return prev;
      current.add(node.id);
      return { ...prev, [activeCategory.id]: Array.from(current) };
    });
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.topRow}>
          <div className={styles.topLeft}>
            <Link href="/" className={styles.topButton} aria-label="back">
              <ArrowLeft className={styles.topIcon} />
            </Link>
            <div className={styles.brand}>
              <div className={styles.title}>Skill Tree</div>
              <div className={styles.subtitle}>Lv.{userLevel} · 可用点数 {remainingPoints}/{skillPoints}</div>
            </div>
          </div>
          <div className={styles.pointsBadge}>{t.skills.litCount(enabledNodes.size)}</div>
        </div>
        <div className={styles.tabRow}>
          {categories.map((category) => (
            <button
              key={category.id}
              className={`${styles.tab} ${category.id === activeCategory.id ? styles.tabActive : ""}`}
              onClick={() => setActiveCategoryId(category.id)}
            >
              {category.label}
            </button>
          ))}
        </div>
      </header>

      <div className={styles.body}>
        <div className={styles.treeWrap}>
          <div className={styles.treeCanvas} style={{ height: canvasHeight }}>
            <svg
              className={styles.treeLines}
              width="100%"
              height={canvasHeight}
              viewBox={`0 0 ${svgWidth} ${canvasHeight}`}
              preserveAspectRatio="xMidYMid meet"
            >
              {activeCategory.nodes.flatMap((node) =>
                node.prereq.map((parentId) => {
                  const parent = activeCategory.nodes.find((n) => n.id === parentId);
                  if (!parent) return null;
                  const x1 = getSvgX(parent.x);
                  const y1 = parent.y * unitY + unitY / 2;
                  const x2 = getSvgX(node.x);
                  const y2 = node.y * unitY + unitY / 2;
                  const active = enabledNodes.has(parent.id) && enabledNodes.has(node.id);
                  return (
                    <line
                      key={`${parent.id}-${node.id}`}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      className={active ? styles.lineActive : styles.line}
                    />
                  );
                })
              )}
            </svg>
            {activeCategory.nodes.map((node) => {
              const nodeState = getNodeState(node, enabledNodes);
              const isSelected = selectedNode?.id === node.id;

              return (
                <button
                  key={node.id}
                  className={`${styles.node} ${nodeState.isEnabled ? styles.nodeActive : ""} ${
                    nodeState.isBlocked ? styles.nodeLocked : ""
                  } ${isSelected ? styles.nodeSelected : ""}`}
                  onClick={() => {
                    if (isSelected) {
                      handleToggle(node);
                      return;
                    }
                    setSelectedByCategory((prev) => ({ ...prev, [activeCategory.id]: node.id }));
                  }}
                  style={{
                    left: getPercentX(node.x),
                    top: node.y * unitY + unitY / 2,
                    width: nodeSize,
                    height: nodeSize,
                  }}
                >
                  <div className={styles.nodeRing}>
                    <div className={styles.nodeGlow} />
                    <div className={styles.nodeGlyph}>{node.name.slice(0, 2)}</div>
                  </div>
                </button>
            );
          })}
          </div>
        </div>
        <aside className={styles.detail}>
          <div className={styles.detailTitle}>{selectedNode?.name}</div>
          <div className={styles.detailSubtitle}>{selectedNode?.description}</div>
          <div className={styles.detailExample}>{t.skills.example}：{selectedNode?.example}</div>
          <div className={styles.detailCost}>{t.skills.consume}：{t.skills.points(selectedNode?.cost ?? 0)}</div>
          <div className={styles.detailStatus}>
            {selectedNode ? getNodeState(selectedNode, enabledNodes).status : ""}
          </div>
          <button
            className={`${styles.detailAction} ${
              selectedNode && enabledNodes.has(selectedNode.id) ? styles.detailActionActive : ""
            }`}
            onClick={() => selectedNode && handleToggle(selectedNode)}
            disabled={
              !selectedNode ||
              (!getNodeState(selectedNode, enabledNodes).canEnable &&
                !getNodeState(selectedNode, enabledNodes).canDisable)
            }
          >
            {selectedNode && enabledNodes.has(selectedNode.id) ? "取消点亮" : "点亮技能"}
          </button>
        </aside>
      </div>
    </div>
  );
}
