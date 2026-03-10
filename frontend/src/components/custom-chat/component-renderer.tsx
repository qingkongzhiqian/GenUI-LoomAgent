"use client";

import React, { createContext, useContext } from "react";
import { useT } from "@/i18n";
import type { Translations } from "@/i18n/locales/zh";
import dynamic from "next/dynamic";
import { SimpleCard } from "./simple-card";
import { DetailPanel } from "@/components/primitives";

const Graph = dynamic(() => import("@/components/charts/graph").then(m => m.Graph));
const DataList = dynamic(() => import("@/components/primitives/data-list").then(m => m.DataList));
const DataTable = dynamic(() => import("@/components/primitives/data-table").then(m => m.DataTable));
const TripCard = dynamic(() => import("@/components/primitives/trip-card").then(m => m.TripCard));
const MetricCard = dynamic(() => import("@/components/primitives/metric-card").then(m => m.MetricCard));
const AgentProfileCard = dynamic(() => import("@/components/primitives/agent-profile-card").then(m => m.AgentProfileCard));
const POIList = dynamic(() => import("@/components/primitives/poi-list").then(m => m.POIList));
const WeatherCard = dynamic(() => import("@/components/primitives/weather-card").then(m => m.WeatherCard));
const StepCard = dynamic(() => import("@/components/primitives/step-card").then(m => m.StepCard));
const QuoteCard = dynamic(() => import("@/components/primitives/quote-card").then(m => m.QuoteCard));
const LinkPreview = dynamic(() => import("@/components/primitives/link-preview").then(m => m.LinkPreview));
import type {
  ComponentAction,
  ComponentDataSingle,
  ComponentDataComposite,
  ComponentData,
} from "@/lib/api-client";
import { isSingleComponent, isCompositeComponent } from "@/lib/api-client";
import { cn } from "@/lib/utils";

/* ---- Component Action Context ---- */

type DispatchAction = (action: ComponentAction) => void;

const ComponentActionContext = createContext<DispatchAction | null>(null);

export function ComponentActionProvider({
  onAction,
  children,
}: {
  onAction: DispatchAction;
  children: React.ReactNode;
}) {
  return (
    <ComponentActionContext.Provider value={onAction}>
      {children}
    </ComponentActionContext.Provider>
  );
}

export function useComponentAction(): DispatchAction {
  const dispatch = useContext(ComponentActionContext);
  if (!dispatch) {
    return () => {};
  }
  return dispatch;
}

/* ---- Self-Describing Component Registration ---- */

type Props = Record<string, unknown>;
type InjectFn = (props: Props, dispatch: DispatchAction) => Props;

interface ComponentRegistration {
  component: React.ComponentType<Props>;
  injectProps?: InjectFn;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function reg(component: React.ComponentType<any>, injectProps?: InjectFn): ComponentRegistration {
  return { component, injectProps };
}

/* -- Reusable inject helpers -- */

function makeItemActionInjector(componentName: string, itemsKey = "items"): InjectFn {
  return (props, dispatch) => ({
    ...props,
    onItemAction: (itemId: string) => {
      const items = (props[itemsKey] as Array<Record<string, unknown>>) || [];
      const item = items.find((i) => i.id === itemId);
      dispatch({
        type: "item_action",
        componentName,
        payload: { itemId, itemTitle: item?.title || "" },
      });
    },
  });
}

function makeSimpleActionInjector(componentName: string, titleKey = "title"): InjectFn {
  return (props, dispatch) => ({
    ...props,
    onAction: (actionId: string) => {
      dispatch({
        type: actionId,
        componentName,
        payload: { actionId, panelTitle: props[titleKey] || "" },
      });
    },
  });
}

/* -- Props validation: required fields + array type checks -- */

type FieldCheck = { key: string; type: "any" | "array" | "object" | "string" | "number" };

const REQUIRED_PROPS: Record<string, FieldCheck[]> = {
  DataList:     [{ key: "items", type: "array" }],
  DetailPanel:  [{ key: "title", type: "string" }, { key: "sections", type: "array" }],
  DataTable:    [{ key: "columns", type: "array" }, { key: "rows", type: "array" }],
  MetricCard:   [{ key: "items", type: "array" }],
  Graph:        [{ key: "data", type: "object" }],
  POIList:      [{ key: "items", type: "array" }],
  TripCard:     [{ key: "from", type: "object" }, { key: "to", type: "object" }],
  WeatherCard:  [{ key: "city", type: "string" }, { key: "condition", type: "string" }, { key: "temperature", type: "number" }],
  StepCard:     [{ key: "steps", type: "array" }],
  QuoteCard:    [{ key: "content", type: "string" }],
  LinkPreview:  [{ key: "items", type: "array" }],
};

function validateProps(name: string, props: Props, t: Translations): string | null {
  const checks = REQUIRED_PROPS[name];
  if (!checks) return null;
  for (const { key, type } of checks) {
    const val = props[key];
    if (val === undefined || val === null) return t.error.missingField(key);
    if (type === "array" && !Array.isArray(val)) return t.error.shouldBeArray(key);
    if (type === "object" && (typeof val !== "object" || Array.isArray(val))) return t.error.shouldBeObject(key);
    if (type === "string" && typeof val !== "string") return t.error.shouldBeString(key);
    if (type === "number" && typeof val !== "number") return t.error.shouldBeNumber(key);
  }
  return null;
}

/* -- Registry -- */

const REGISTRY: Record<string, ComponentRegistration> = {
  // === Primitives ===
  DataList: reg(DataList, (props, dispatch) => ({
    ...props,
    onItemAction: (itemId: string) => {
      const items = (props.items as Array<Record<string, unknown>>) || [];
      const item = items.find((i) => i.id === itemId);
      dispatch({ type: "item_action", componentName: "DataList", payload: { itemId, itemTitle: item?.title || "" } });
    },
    ...(props.searchKeyword ? {
      onSearch: (query: string) => {
        dispatch({ type: "action_chip", componentName: "DataList", payload: { label: "搜索", query } });
      },
    } : {}),
  })),
  DetailPanel: reg(DetailPanel, makeSimpleActionInjector("DetailPanel")),
  DataTable: reg(DataTable),
  TripCard: reg(TripCard, (props, dispatch) => ({
    ...props,
    onAction: (tripId: string) => {
      dispatch({ type: "trip_action", componentName: "TripCard", payload: { tripId, carrier: props.carrier || "", price: props.price || "" } });
    },
  })),
  MetricCard: reg(MetricCard, (props, dispatch) => ({
    ...props,
    onItemAction: (itemId: string) => {
      const items = (props.items as Array<Record<string, unknown>>) || [];
      const item = items.find((i) => i.id === itemId);
      dispatch({ type: "metric_action", componentName: "MetricCard", payload: { itemId, label: item?.label || "" } });
    },
  })),
  AgentProfileCard: reg(AgentProfileCard),
  POIList: reg(POIList, makeItemActionInjector("POIList")),
  WeatherCard: reg(WeatherCard),
  StepCard: reg(StepCard, makeItemActionInjector("StepCard", "steps")),
  QuoteCard: reg(QuoteCard),
  LinkPreview: reg(LinkPreview, makeItemActionInjector("LinkPreview")),

  // === Charts ===
  Graph: reg(Graph),

  // === Utility ===
  DataCard: reg(SimpleCard),
};

// Aliases
REGISTRY["ChartView"] = REGISTRY["Graph"];

/* ---- Error Boundary ---- */

interface FallbackState {
  hasError: boolean;
  errorMessage: string;
}

class ComponentErrorBoundary extends React.Component<
  { name: string; errorLabel: string; children: React.ReactNode },
  FallbackState
> {
  constructor(props: { name: string; errorLabel: string; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error: Error): FallbackState {
    return { hasError: true, errorMessage: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 bg-gray-50 border border-gray-200 rounded-[16px] text-sm">
          <div className="text-neutral-500 font-light">
            {this.props.errorLabel}
            <span className="ml-1.5 text-neutral-400 text-xs">({this.props.name})</span>
          </div>
          {this.state.errorMessage && (
            <div className="mt-1 text-xs text-neutral-400 truncate">{this.state.errorMessage}</div>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}

/* ---- Single Component Renderer ---- */

const SingleComponentRenderer = React.memo(function SingleComponentRenderer({
  name,
  props,
}: {
  name: string;
  props: Props;
}) {
  const dispatch = useComponentAction();
  const t = useT();
  const registration = REGISTRY[name];

  if (!registration) {
    return (
      <div className="p-4 bg-orange-50 border border-orange-200/50 rounded-[16px] text-orange-600 text-sm font-light">
        {t.error.unknownComponent}: {name}
      </div>
    );
  }

  const validationError = validateProps(name, props, t);
  if (validationError) {
    return (
      <div className="p-4 bg-amber-50 border border-amber-200/50 rounded-[16px] text-sm">
        <div className="text-amber-600 font-light">
          {t.error.incompleteData}
          <span className="ml-1.5 text-amber-400 text-xs">({name})</span>
        </div>
        <div className="mt-1 text-xs text-amber-500/70">{validationError}</div>
      </div>
    );
  }

  const finalProps = registration.injectProps ? registration.injectProps(props, dispatch) : props;
  const Comp = registration.component;
  return (
    <ComponentErrorBoundary name={name} errorLabel={t.error.componentRenderError}>
      <Comp {...finalProps} />
    </ComponentErrorBoundary>
  );
});

/* ---- Composite Layout Renderer ---- */

function SectionedComposite({ children }: { children: ComponentDataSingle[] }) {
  return (
    <div className="flex flex-col gap-0">
      {children.map((child, index) => {
        const title = child.props.title as string | undefined;
        const subtitle = child.props.subtitle as string | undefined;
        const hasHeader = !!(title || subtitle);
        const childProps = hasHeader
          ? { ...child.props, title: undefined, subtitle: undefined }
          : child.props;

        return (
          <div key={`section-${index}`} className={cn(index > 0 && "mt-5")}>
            {hasHeader && (
              <div className="mb-2 px-1">
                {title && (
                  <h3 className="text-[14px] font-medium text-neutral-800">{title}</h3>
                )}
                {subtitle && (
                  <p className="text-[12px] text-neutral-500 mt-0.5 leading-relaxed">{subtitle}</p>
                )}
              </div>
            )}
            <SingleComponentRenderer name={child.name} props={childProps} />
          </div>
        );
      })}
    </div>
  );
}

const CompositeRenderer = React.memo(function CompositeRenderer({ data }: { data: ComponentDataComposite }) {
  const isSectioned =
    data.layout === "vertical" &&
    data.children.length > 1 &&
    data.children.some((c) => c.props.title || c.props.subtitle);

  if (isSectioned) {
    return <SectionedComposite children={data.children} />;
  }

  const layoutClass = cn(
    "flex gap-3",
    data.layout === "vertical" && "flex-col",
    data.layout === "horizontal" && "flex-row overflow-x-auto",
    data.layout === "grid" && "flex-col",
  );

  return (
    <div className={layoutClass}>
      {data.children.map((child, index) => (
        <SingleComponentRenderer
          key={`${child.name}-${index}`}
          name={child.name}
          props={child.props}
        />
      ))}
    </div>
  );
});

/* ---- Skeleton Preview ---- */

export const ComponentSkeleton = React.memo(function ComponentSkeleton({
  name: _name,
  count = 3,
}: {
  name: string;
  count?: number;
}) {
  return (
    <div className="bg-gray-50 rounded-[20px] border border-gray-100 p-6 animate-pulse">
      <div className="h-4 w-32 bg-gray-200 rounded-full mb-4" />
      <div className="space-y-3">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="h-3 bg-gray-200 rounded-full" style={{ width: `${80 - i * 10}%` }} />
        ))}
      </div>
    </div>
  );
});

/* ---- Main Renderer ---- */

interface ComponentRendererProps {
  name?: string;
  props?: Props;
  data?: ComponentData;
  dataList?: ComponentData[];
}

export const ComponentRenderer = React.memo(function ComponentRenderer({
  name,
  props,
  data,
  dataList,
}: ComponentRendererProps) {
  if (dataList && dataList.length > 0) {
    return (
      <div className="flex flex-col gap-3">
        {dataList.map((item, index) => {
          if (!item) return null;
          if (isCompositeComponent(item)) {
            return <CompositeRenderer key={`multi-${index}`} data={item} />;
          }
          if (isSingleComponent(item)) {
            return (
              <SingleComponentRenderer
                key={`multi-${index}`}
                name={item.name}
                props={item.props}
              />
            );
          }
          return null;
        })}
      </div>
    );
  }

  if (data) {
    if (isCompositeComponent(data)) {
      return <CompositeRenderer data={data} />;
    }
    if (isSingleComponent(data)) {
      return <SingleComponentRenderer name={data.name} props={data.props} />;
    }
    return null;
  }

  if (name && props) {
    return <SingleComponentRenderer name={name} props={props} />;
  }

  return null;
});
