import type { Meta, StoryObj } from "@storybook/react";
import { DataList } from "./data-list";

const meta: Meta<typeof DataList> = {
  title: "Primitives/DataList",
  component: DataList,
};
export default meta;
type Story = StoryObj<typeof DataList>;

export const Default: Story = {
  args: {
    title: "搜索结果",
    items: [
      { id: "1", title: "React 19 新特性速览", subtitle: "技术博客", description: "深入解析 React 19 的 Server Components、Actions 等核心特性..." },
      { id: "2", title: "TypeScript 5.5 发布", subtitle: "更新日志", description: "新增 inferred type predicates、isolated declarations 等功能..." },
      { id: "3", title: "Next.js 15 性能优化指南", subtitle: "最佳实践", description: "从 PPR 到 Turbopack，全面提升你的 Next.js 应用性能..." },
    ],
  },
};

export const WithImages: Story = {
  args: {
    title: "推荐列表",
    items: [
      { id: "1", title: "东京三日游攻略", subtitle: "旅行", image: "https://picsum.photos/seed/tokyo/80/80" },
      { id: "2", title: "京都赏樱路线", subtitle: "旅行", image: "https://picsum.photos/seed/kyoto/80/80" },
    ],
  },
};

export const Empty: Story = {
  args: { title: "列表", items: [] },
};
