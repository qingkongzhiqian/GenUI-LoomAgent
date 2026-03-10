import type { Meta, StoryObj } from "@storybook/react";
import { DetailPanel } from "./detail-panel";

const meta: Meta<typeof DetailPanel> = {
  title: "Primitives/DetailPanel",
  component: DetailPanel,
};
export default meta;
type Story = StoryObj<typeof DetailPanel>;

export const Default: Story = {
  args: {
    title: "iPhone 16 Pro Max",
    subtitle: "智能手机",
    sections: [
      { label: "处理器", value: "A18 Pro" },
      { label: "屏幕", value: "6.9 英寸 Super Retina XDR OLED" },
      { label: "电池", value: "4685mAh" },
      { label: "存储", value: "256GB / 512GB / 1TB" },
      { label: "摄像头", value: "4800 万像素主摄 + 超广角 + 长焦" },
      { label: "重量", value: "227g" },
    ],
    rating: { score: 4.8, count: 12580 },
  },
};

export const WithActions: Story = {
  args: {
    ...Default.args,
    actions: [
      { id: "compare", label: "对比" },
      { id: "buy", label: "购买" },
    ],
  },
};
