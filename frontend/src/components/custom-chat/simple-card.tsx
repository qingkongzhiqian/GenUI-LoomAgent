"use client";

/**
 * 简单数据卡片 - 通用 GenUI 渲染降级组件
 */
interface Option {
  id: string;
  label: string;
  value: string;
  description?: string;
  url?: string;
}

interface SimpleCardProps {
  title?: string;
  options?: Option[];
}

export function SimpleCard({ title, options = [] }: SimpleCardProps) {
  return (
    <div className="w-full rounded-[20px] border border-gray-100 bg-gray-50 p-4 shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
      {title && (
        <h2 className="text-base font-light text-neutral-900 mb-3">
          {title}
        </h2>
      )}
      <div className="space-y-2">
        {options.map((opt) => (
          <div
            key={opt.id}
            className="p-3 rounded-2xl bg-gray-50/60 border border-gray-100"
          >
            <h3 className="font-medium text-sm text-neutral-800">
              {opt.label}
            </h3>
            <p className="text-sm text-neutral-600 mt-0.5">
              {opt.value}
            </p>
            {opt.description && (
              <p className="text-xs text-neutral-400 mt-1">
                {opt.description}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
