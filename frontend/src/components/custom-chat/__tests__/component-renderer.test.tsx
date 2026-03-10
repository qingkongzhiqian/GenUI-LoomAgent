import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  ComponentRenderer,
  ComponentSkeleton,
} from "../component-renderer";

describe("ComponentRenderer", () => {
  it("renders nothing when no props given", () => {
    const { container } = render(<ComponentRenderer />);
    expect(container.innerHTML).toBe("");
  });

  it("renders unknown component fallback", () => {
    render(<ComponentRenderer name="NonExistent" props={{}} />);
    expect(screen.getByText(/未知组件/)).toBeInTheDocument();
  });

  it("renders DetailPanel by name + props", () => {
    render(
      <ComponentRenderer
        name="DetailPanel"
        props={{
          title: "测试面板",
          sections: [{ label: "状态", value: "正常" }],
        }}
      />
    );
    expect(screen.getByText("测试面板")).toBeInTheDocument();
  });

  it("renders composite layout", () => {
    render(
      <ComponentRenderer
        data={{
          layout: "vertical",
          children: [
            { name: "DetailPanel", props: { title: "Panel 1", sections: [{ label: "a", value: "1" }] } },
            { name: "DetailPanel", props: { title: "Panel 2", sections: [{ label: "b", value: "2" }] } },
          ],
        }}
      />
    );
    expect(screen.getByText("Panel 1")).toBeInTheDocument();
    expect(screen.getByText("Panel 2")).toBeInTheDocument();
  });

  it("renders dataList (multi-intent)", () => {
    render(
      <ComponentRenderer
        dataList={[
          { name: "DetailPanel", props: { title: "A", sections: [{ label: "x", value: "1" }] } },
          { name: "DetailPanel", props: { title: "B", sections: [{ label: "y", value: "2" }] } },
        ]}
      />
    );
    expect(screen.getByText("A")).toBeInTheDocument();
    expect(screen.getByText("B")).toBeInTheDocument();
  });
});

describe("ComponentSkeleton", () => {
  it("renders generic skeleton", () => {
    const { container } = render(<ComponentSkeleton name="DetailPanel" count={3} />);
    expect(container.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);
  });
});
