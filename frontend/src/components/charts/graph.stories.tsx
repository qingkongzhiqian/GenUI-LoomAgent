import type { Meta, StoryObj } from "@storybook/react";
import { Graph } from "./graph";

const meta: Meta<typeof Graph> = {
  title: "Charts/Graph",
  component: Graph,
};
export default meta;
type Story = StoryObj<typeof Graph>;

export const BarChart: Story = {
  args: {
    title: "月度销售额",
    data: {
      type: "bar",
      labels: ["1月", "2月", "3月", "4月", "5月", "6月"],
      datasets: [{ label: "销售额(万)", data: [12, 19, 8, 15, 22, 18] }],
    },
  },
};

export const LineChart: Story = {
  args: {
    title: "价格走势",
    data: {
      type: "line",
      labels: ["1月", "2月", "3月", "4月", "5月", "6月"],
      datasets: [
        { label: "iPhone 16", data: [9999, 9799, 9599, 9399, 9199, 8999], color: "#3b82f6" },
        { label: "华为 Mate 70", data: [6499, 6499, 6299, 6199, 5999, 5999], color: "#ef4444" },
      ],
    },
  },
};

export const PieChart: Story = {
  args: {
    title: "品牌市场份额",
    data: {
      type: "pie",
      labels: ["Apple", "华为", "小米", "OPPO", "vivo"],
      datasets: [{ label: "份额", data: [28, 22, 18, 16, 16] }],
    },
  },
};
