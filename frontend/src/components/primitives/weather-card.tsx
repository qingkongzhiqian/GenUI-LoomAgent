"use client";

import { cn } from "@/lib/utils";
import { useT } from "@/i18n";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type WeatherCondition =
  | "sunny"
  | "partly_cloudy"
  | "cloudy"
  | "overcast"
  | "rain"
  | "heavy_rain"
  | "thunderstorm"
  | "snow"
  | "sleet"
  | "fog"
  | "windy"
  | "haze";

export interface WeatherForecastDay {
  day: string;
  condition: WeatherCondition;
  high: number;
  low: number;
}

export interface WeatherCardProps {
  city: string;
  condition: WeatherCondition;
  temperature: number;
  feelsLike?: number;
  high?: number;
  low?: number;
  humidity?: number;
  wind?: string;
  uv?: string;
  aqi?: { value: number; label: string; color?: string };
  updatedAt?: string;
  forecast?: WeatherForecastDay[];
}

/* ------------------------------------------------------------------ */
/*  Condition → accent / bg (labels via i18n)                            */
/* ------------------------------------------------------------------ */

const CONDITION_META: Record<
  WeatherCondition,
  { accent: string; bg: string }
> = {
  sunny:         { accent: "#f59e0b", bg: "from-amber-50 to-orange-50" },
  partly_cloudy: { accent: "#60a5fa", bg: "from-blue-50 to-sky-50" },
  cloudy:        { accent: "#94a3b8", bg: "from-gray-50 to-slate-100" },
  overcast:      { accent: "#64748b", bg: "from-slate-100 to-gray-100" },
  rain:          { accent: "#3b82f6", bg: "from-blue-50 to-indigo-50" },
  heavy_rain:    { accent: "#2563eb", bg: "from-blue-100 to-indigo-100" },
  thunderstorm:  { accent: "#7c3aed", bg: "from-violet-50 to-purple-50" },
  snow:          { accent: "#06b6d4", bg: "from-cyan-50 to-blue-50" },
  sleet:         { accent: "#0ea5e9", bg: "from-sky-50 to-cyan-50" },
  fog:           { accent: "#a8a29e", bg: "from-stone-50 to-gray-50" },
  windy:         { accent: "#0d9488", bg: "from-teal-50 to-emerald-50" },
  haze:          { accent: "#a3a3a3", bg: "from-neutral-100 to-stone-100" },
};

/* ------------------------------------------------------------------ */
/*  SVG Weather Icons (inline, no external deps)                       */
/* ------------------------------------------------------------------ */

function WeatherIcon({
  condition,
  size = 64,
}: {
  condition: WeatherCondition;
  size?: number;
}) {
  const s = size;
  const cx = s / 2;
  const cy = s / 2;

  switch (condition) {
    case "sunny":
      return (
        <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} fill="none">
          <circle cx={cx} cy={cy} r={s * 0.22} fill="#FBBF24" />
          <circle cx={cx} cy={cy} r={s * 0.18} fill="#F59E0B" />
          {Array.from({ length: 8 }).map((_, i) => {
            const angle = (i * 45 * Math.PI) / 180;
            const x1 = cx + Math.cos(angle) * s * 0.3;
            const y1 = cy + Math.sin(angle) * s * 0.3;
            const x2 = cx + Math.cos(angle) * s * 0.4;
            const y2 = cy + Math.sin(angle) * s * 0.4;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#FBBF24"
                strokeWidth={s * 0.04}
                strokeLinecap="round"
              />
            );
          })}
        </svg>
      );

    case "partly_cloudy":
      return (
        <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} fill="none">
          <circle cx={s * 0.62} cy={s * 0.3} r={s * 0.15} fill="#FBBF24" />
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const angle = (deg * Math.PI) / 180;
            const x1 = s * 0.62 + Math.cos(angle) * s * 0.2;
            const y1 = s * 0.3 + Math.sin(angle) * s * 0.2;
            const x2 = s * 0.62 + Math.cos(angle) * s * 0.27;
            const y2 = s * 0.3 + Math.sin(angle) * s * 0.27;
            return (
              <line
                key={deg}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#FBBF24"
                strokeWidth={s * 0.03}
                strokeLinecap="round"
              />
            );
          })}
          <ellipse cx={s * 0.38} cy={s * 0.58} rx={s * 0.28} ry={s * 0.16} fill="#E2E8F0" />
          <circle cx={s * 0.28} cy={s * 0.48} r={s * 0.12} fill="#E2E8F0" />
          <circle cx={s * 0.45} cy={s * 0.44} r={s * 0.14} fill="#E2E8F0" />
        </svg>
      );

    case "cloudy":
    case "overcast":
      return (
        <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} fill="none">
          <ellipse cx={cx} cy={s * 0.58} rx={s * 0.32} ry={s * 0.17} fill={condition === "overcast" ? "#CBD5E1" : "#E2E8F0"} />
          <circle cx={s * 0.32} cy={s * 0.45} r={s * 0.14} fill={condition === "overcast" ? "#CBD5E1" : "#E2E8F0"} />
          <circle cx={cx} cy={s * 0.38} r={s * 0.18} fill={condition === "overcast" ? "#94A3B8" : "#CBD5E1"} />
          <circle cx={s * 0.62} cy={s * 0.44} r={s * 0.13} fill={condition === "overcast" ? "#CBD5E1" : "#E2E8F0"} />
        </svg>
      );

    case "rain":
    case "heavy_rain":
      return (
        <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} fill="none">
          <ellipse cx={cx} cy={s * 0.42} rx={s * 0.3} ry={s * 0.15} fill="#94A3B8" />
          <circle cx={s * 0.3} cy={s * 0.32} r={s * 0.12} fill="#94A3B8" />
          <circle cx={cx} cy={s * 0.28} r={s * 0.15} fill="#64748B" />
          <circle cx={s * 0.62} cy={s * 0.34} r={s * 0.11} fill="#94A3B8" />
          {(condition === "heavy_rain"
            ? [0.28, 0.42, 0.56, 0.7, 0.35, 0.63]
            : [0.33, 0.5, 0.67]
          ).map((xp, i) => (
            <line
              key={i}
              x1={s * xp}
              y1={s * 0.6 + (i % 2) * s * 0.04}
              x2={s * xp - s * 0.03}
              y2={s * 0.72 + (i % 2) * s * 0.04}
              stroke="#60A5FA"
              strokeWidth={s * 0.03}
              strokeLinecap="round"
            />
          ))}
        </svg>
      );

    case "thunderstorm":
      return (
        <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} fill="none">
          <ellipse cx={cx} cy={s * 0.38} rx={s * 0.3} ry={s * 0.15} fill="#64748B" />
          <circle cx={s * 0.32} cy={s * 0.28} r={s * 0.12} fill="#64748B" />
          <circle cx={cx} cy={s * 0.24} r={s * 0.15} fill="#475569" />
          <circle cx={s * 0.62} cy={s * 0.3} r={s * 0.11} fill="#64748B" />
          <polygon
            points={`${s * 0.48},${s * 0.52} ${s * 0.55},${s * 0.52} ${s * 0.5},${s * 0.66} ${s * 0.58},${s * 0.66} ${s * 0.44},${s * 0.85} ${s * 0.48},${s * 0.7} ${s * 0.42},${s * 0.7}`}
            fill="#FBBF24"
          />
        </svg>
      );

    case "snow":
      return (
        <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} fill="none">
          <ellipse cx={cx} cy={s * 0.42} rx={s * 0.3} ry={s * 0.15} fill="#CBD5E1" />
          <circle cx={s * 0.32} cy={s * 0.32} r={s * 0.12} fill="#CBD5E1" />
          <circle cx={cx} cy={s * 0.28} r={s * 0.15} fill="#94A3B8" />
          <circle cx={s * 0.62} cy={s * 0.34} r={s * 0.11} fill="#CBD5E1" />
          {[
            [0.3, 0.65],
            [0.5, 0.62],
            [0.7, 0.67],
            [0.38, 0.78],
            [0.6, 0.76],
          ].map(([xp, yp], i) => (
            <text
              key={i}
              x={s * xp}
              y={s * yp}
              textAnchor="middle"
              dominantBaseline="central"
              fill="#93C5FD"
              style={{ fontSize: s * 0.12 }}
            >
              ✦
            </text>
          ))}
        </svg>
      );

    case "sleet":
      return (
        <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} fill="none">
          <ellipse cx={cx} cy={s * 0.42} rx={s * 0.3} ry={s * 0.15} fill="#94A3B8" />
          <circle cx={s * 0.32} cy={s * 0.32} r={s * 0.12} fill="#94A3B8" />
          <circle cx={cx} cy={s * 0.28} r={s * 0.15} fill="#64748B" />
          <line x1={s * 0.35} y1={s * 0.6} x2={s * 0.33} y2={s * 0.72} stroke="#60A5FA" strokeWidth={s * 0.025} strokeLinecap="round" />
          <line x1={s * 0.6} y1={s * 0.62} x2={s * 0.58} y2={s * 0.74} stroke="#60A5FA" strokeWidth={s * 0.025} strokeLinecap="round" />
          <text x={s * 0.48} y={s * 0.72} textAnchor="middle" dominantBaseline="central" fill="#93C5FD" style={{ fontSize: s * 0.11 }}>✦</text>
          <text x={s * 0.68} y={s * 0.82} textAnchor="middle" dominantBaseline="central" fill="#93C5FD" style={{ fontSize: s * 0.11 }}>✦</text>
        </svg>
      );

    case "fog":
      return (
        <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} fill="none">
          {[0.3, 0.42, 0.54, 0.66].map((yp, i) => (
            <line
              key={i}
              x1={s * (0.18 + (i % 2) * 0.06)}
              y1={s * yp}
              x2={s * (0.82 - (i % 2) * 0.06)}
              y2={s * yp}
              stroke="#CBD5E1"
              strokeWidth={s * 0.05}
              strokeLinecap="round"
              opacity={1 - i * 0.15}
            />
          ))}
        </svg>
      );

    case "windy":
      return (
        <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} fill="none">
          <path d={`M${s * 0.15},${s * 0.35} Q${s * 0.5},${s * 0.25} ${s * 0.7},${s * 0.35} Q${s * 0.82},${s * 0.4} ${s * 0.75},${s * 0.28}`} stroke="#0D9488" strokeWidth={s * 0.035} strokeLinecap="round" fill="none" />
          <path d={`M${s * 0.12},${s * 0.5} Q${s * 0.45},${s * 0.42} ${s * 0.78},${s * 0.5}`} stroke="#0D9488" strokeWidth={s * 0.035} strokeLinecap="round" fill="none" opacity="0.7" />
          <path d={`M${s * 0.2},${s * 0.65} Q${s * 0.5},${s * 0.58} ${s * 0.65},${s * 0.65} Q${s * 0.75},${s * 0.68} ${s * 0.7},${s * 0.6}`} stroke="#0D9488" strokeWidth={s * 0.035} strokeLinecap="round" fill="none" opacity="0.5" />
        </svg>
      );

    case "haze":
      return (
        <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} fill="none">
          <circle cx={cx} cy={s * 0.35} r={s * 0.12} fill="#D4D4D4" opacity="0.5" />
          <circle cx={s * 0.38} cy={s * 0.45} r={s * 0.18} fill="#A3A3A3" opacity="0.4" />
          <circle cx={s * 0.58} cy={s * 0.5} r={s * 0.16} fill="#D4D4D4" opacity="0.35" />
          {[0.38, 0.52, 0.66].map((yp, i) => (
            <line
              key={i}
              x1={s * 0.2}
              y1={s * yp}
              x2={s * 0.8}
              y2={s * yp}
              stroke="#A3A3A3"
              strokeWidth={s * 0.03}
              strokeLinecap="round"
              opacity={0.3 - i * 0.06}
            />
          ))}
        </svg>
      );
  }
}

function MiniWeatherIcon({
  condition,
  size = 28,
}: {
  condition: WeatherCondition;
  size?: number;
}) {
  return <WeatherIcon condition={condition} size={size} />;
}

/* ------------------------------------------------------------------ */
/*  AQI color helper                                                   */
/* ------------------------------------------------------------------ */

const AQI_DEFAULTS: Record<string, string> = {
  优: "bg-emerald-50 text-emerald-600",
  良: "bg-green-50 text-green-600",
  轻度: "bg-yellow-50 text-yellow-600",
  中度: "bg-orange-50 text-orange-600",
  重度: "bg-red-50 text-red-600",
  严重: "bg-purple-50 text-purple-600",
};

function aqiClass(label: string, color?: string): string {
  if (color && AQI_DEFAULTS[color]) return AQI_DEFAULTS[color];
  for (const [key, cls] of Object.entries(AQI_DEFAULTS)) {
    if (label.includes(key)) return cls;
  }
  return "bg-gray-50 text-gray-600";
}

/* ------------------------------------------------------------------ */
/*  Temperature range bar for forecast                                 */
/* ------------------------------------------------------------------ */

function TempBar({
  low,
  high,
  globalLow,
  globalHigh,
}: {
  low: number;
  high: number;
  globalLow: number;
  globalHigh: number;
}) {
  const range = globalHigh - globalLow || 1;
  const left = ((low - globalLow) / range) * 100;
  const width = ((high - low) / range) * 100;

  return (
    <div className="relative h-1.5 rounded-full bg-gray-100 w-full">
      <div
        className="absolute h-full rounded-full"
        style={{
          left: `${left}%`,
          width: `${Math.max(width, 4)}%`,
          background: `linear-gradient(90deg, #60A5FA, #F59E0B)`,
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export function WeatherCard({
  city,
  condition,
  temperature,
  feelsLike,
  high,
  low,
  humidity,
  wind,
  uv,
  aqi,
  updatedAt,
  forecast,
}: WeatherCardProps) {
  const t = useT();
  const meta = CONDITION_META[condition] || CONDITION_META.sunny;
  const conditionLabels: Record<string, string> = {
    sunny: t.weather.sunny,
    partly_cloudy: t.weather.cloudy,
    cloudy: t.weather.overcast,
    overcast: t.weather.overcastAlt,
    rain: t.weather.lightRain,
    heavy_rain: t.weather.heavyRain,
    thunderstorm: t.weather.thunderstorm,
    snow: t.weather.snow,
    sleet: t.weather.sleet,
    fog: t.weather.fog,
    windy: t.weather.windy,
    haze: t.weather.haze,
  };
  const conditionLabel = conditionLabels[condition] || condition;

  const globalLow = forecast
    ? Math.min(...forecast.map((d) => d.low))
    : low ?? temperature;
  const globalHigh = forecast
    ? Math.max(...forecast.map((d) => d.high))
    : high ?? temperature;

  return (
    <div
      className={cn(
        "rounded-[20px] overflow-hidden border border-gray-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)]",
        "bg-gradient-to-br",
        meta.bg,
      )}
    >
      {/* Current weather */}
      <div className="px-5 pt-5 pb-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-[13px] text-neutral-500 font-medium">{city}</div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-5xl font-extralight tabular-nums text-neutral-900">
                {temperature}
              </span>
              <span className="text-xl font-extralight text-neutral-400">°</span>
            </div>
            <div className="mt-1 text-sm text-neutral-600">{conditionLabel}</div>
            {(high !== undefined || low !== undefined) && (
              <div className="mt-0.5 text-[12px] text-neutral-400">
                {high !== undefined && `${high}°`}
                {high !== undefined && low !== undefined && " / "}
                {low !== undefined && `${low}°`}
                {feelsLike !== undefined && ` · ${t.weather.feelsLike} ${feelsLike}°`}
              </div>
            )}
          </div>
          <div className="flex-shrink-0 -mt-1 -mr-1">
            <WeatherIcon condition={condition} size={72} />
          </div>
        </div>

        {/* Detail chips */}
        <div className="mt-3 flex flex-wrap gap-2">
          {humidity !== undefined && (
            <span className="text-[11px] px-2 py-1 rounded-full bg-white/70 text-neutral-500">
              💧 {t.weather.humidity} {humidity}%
            </span>
          )}
          {wind && (
            <span className="text-[11px] px-2 py-1 rounded-full bg-white/70 text-neutral-500">
              🌬 {wind}
            </span>
          )}
          {uv && (
            <span className="text-[11px] px-2 py-1 rounded-full bg-white/70 text-neutral-500">
              ☀️ {t.weather.uvIndex} {uv}
            </span>
          )}
          {aqi && (
            <span
              className={cn(
                "text-[11px] px-2 py-1 rounded-full font-medium",
                aqiClass(aqi.label, aqi.color),
              )}
            >
              AQI {aqi.value} {aqi.label}
            </span>
          )}
        </div>

        {updatedAt && (
          <div className="mt-2 text-[10px] text-neutral-400">{updatedAt} {t.weather.updated}</div>
        )}
      </div>

      {/* Forecast */}
      {forecast && forecast.length > 0 && (
        <div className="border-t border-white/60 bg-white/40 backdrop-blur-sm px-5 py-3">
          <div className="space-y-2.5">
            {forecast.map((day, i) => (
                <div key={i} className="flex items-center gap-3 text-[12px]">
                  <span className="w-10 text-neutral-500 flex-shrink-0 font-medium">
                    {day.day}
                  </span>
                  <div className="flex-shrink-0">
                    <MiniWeatherIcon condition={day.condition} size={22} />
                  </div>
                  <span className="w-10 text-[11px] text-neutral-400 flex-shrink-0">
                    {conditionLabels[day.condition] || day.condition}
                  </span>
                  <span className="w-7 text-right tabular-nums text-neutral-400 flex-shrink-0">
                    {day.low}°
                  </span>
                  <div className="flex-1 mx-1">
                    <TempBar
                      low={day.low}
                      high={day.high}
                      globalLow={globalLow}
                      globalHigh={globalHigh}
                    />
                  </div>
                  <span className="w-7 tabular-nums text-neutral-700 flex-shrink-0">
                    {day.high}°
                  </span>
                </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
