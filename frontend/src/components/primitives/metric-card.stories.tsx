import type { Meta, StoryObj } from "@storybook/react";
import { MetricCard } from "./metric-card";

const meta: Meta<typeof MetricCard> = {
  title: "Primitives/MetricCard",
  component: MetricCard,
};
export default meta;
type Story = StoryObj<typeof MetricCard>;

export const Default: Story = {
  args: {
    title: "本月消费分析",
    items: [
      { id: "1", label: "总消费", value: "¥3,280", change: "+12%", changeColor: "red" as const },
      { id: "2", label: "节省金额", value: "¥680", change: "+35%", changeColor: "green" as const },
      { id: "3", label: "购买次数", value: "8", change: "-2", changeColor: "gray" as const },
      { id: "4", label: "平均客单价", value: "¥410", change: "+8%", changeColor: "green" as const },
    ],
  },
};
