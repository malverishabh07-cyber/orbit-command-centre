import { CheckCircle2, Clock, Flame, TrendingUp } from "lucide-react";
import { useMemo } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useOrbit } from "@/context/OrbitContext";
import { ACCENT_COLORS } from "@/types/orbit";
import {
  buildActivityHeatmap,
  buildProductivityTrend,
  buildWeeklyActivity,
  computeFocusStreak,
  computeProductivityScore,
  formatMinutes,
} from "@/utils/metrics";

const HEAT_LEVEL_COLORS = [
  "rgba(148, 163, 209, 0.08)",
  "rgba(168, 85, 247, 0.28)",
  "rgba(168, 85, 247, 0.52)",
  "rgba(34, 211, 238, 0.65)",
  "rgba(34, 211, 238, 0.95)",
];

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string }>;
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-border bg-[#0a0f1e]/95 px-3 py-2 text-xs shadow-2xl backdrop-blur-md">
      <p className="mb-1 font-medium text-foreground">{label}</p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 text-[11px]">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: entry.color ?? "#a855f7" }}
            />
            {entry.name}
          </span>
          <span className="font-mono font-semibold text-foreground tabular-nums">
            {entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export function AnalyticsPage() {
  const { data } = useOrbit();
  const accent = ACCENT_COLORS[data.settings.accent];

  const weekly = useMemo(
    () => buildWeeklyActivity(data.missions, data.focusSessions),
    [data.missions, data.focusSessions],
  );
  const trend = useMemo(
    () => buildProductivityTrend(data.missions, data.focusSessions),
    [data.missions, data.focusSessions],
  );
  const heatmap = useMemo(
    () => buildActivityHeatmap(data.missions, data.focusSessions, data.ideas, 12),
    [data.missions, data.focusSessions, data.ideas],
  );
  const projectData = useMemo(
    () =>
      data.projects.map((p) => ({
        name: p.name.length > 20 ? `${p.name.slice(0, 19)}…` : p.name,
        progress: p.progress,
        color: p.color,
      })),
    [data.projects],
  );

  const totalFocusMinutes = data.focusSessions
    .filter((s) => s.mode === "focus")
    .reduce((sum, s) => sum + s.durationMinutes, 0);
  const completedMissions = data.missions.filter((m) => m.completed).length;
  const streak = computeFocusStreak(data.focusSessions);
  const score = computeProductivityScore(data.projects, data.missions, data.focusSessions);

  // Split 84 cells into 12 columns of 7 days
  const heatmapColumns = useMemo(() => {
    const cols: Array<typeof heatmap> = [];
    for (let i = 0; i < heatmap.length; i += 7) {
      cols.push(heatmap.slice(i, i + 7));
    }
    return cols;
  }, [heatmap]);

  return (
    <div className="space-y-6">
      {/* KPI Summary */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryTile
          icon={TrendingUp}
          label="Productivity Score"
          value={`${score}%`}
          color={accent.primary}
        />
        <SummaryTile
          icon={Clock}
          label="Total Focus Time"
          value={formatMinutes(totalFocusMinutes)}
          color={accent.secondary}
        />
        <SummaryTile
          icon={CheckCircle2}
          label="Missions Accomplished"
          value={`${completedMissions}/${data.missions.length}`}
          color="#34d399"
        />
        <SummaryTile
          icon={Flame}
          label="Focus Streak"
          value={`${streak} days`}
          color="#f59e0b"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="orbit-card rounded-2xl p-5">
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-foreground">
              Weekly Activity
            </h2>
            <p className="text-xs text-muted-foreground">
              Focus minutes logged across the last 7 days
            </p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="rgba(148,163,209,0.08)" vertical={false} />
                <XAxis
                  dataKey="day"
                  stroke="#8f9bb8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis stroke="#8f9bb8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
                <Bar
                  dataKey="focusMinutes"
                  name="Focus (min)"
                  fill={accent.primary}
                  radius={[8, 8, 2, 2]}
                  maxBarSize={38}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="orbit-card rounded-2xl p-5">
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-foreground">
              Productivity Trend
            </h2>
            <p className="text-xs text-muted-foreground">
              14-day momentum score computed from focus time and completed missions
            </p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="orbitTrendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={accent.secondary} stopOpacity={0.38} />
                    <stop offset="100%" stopColor={accent.secondary} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(148,163,209,0.08)" vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke="#8f9bb8"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  interval={2}
                />
                <YAxis
                  stroke="#8f9bb8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, 100]}
                />
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="score"
                  name="Momentum"
                  stroke={accent.secondary}
                  strokeWidth={2.4}
                  fill="url(#orbitTrendGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Charts Row 2: Project Completion + Activity Heatmap */}
      <div className="grid gap-6 xl:grid-cols-[1.15fr_1fr]">
        <section className="orbit-card rounded-2xl p-5">
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-foreground">
              Project Completion
            </h2>
            <p className="text-xs text-muted-foreground">
              Current progress percentage across every orbiting planet
            </p>
          </div>
          {projectData.length === 0 ? (
            <div className="flex h-[240px] items-center justify-center rounded-xl border border-dashed border-border text-xs text-muted-foreground">
              Create a project in Universe to track completion telemetry.
            </div>
          ) : (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={projectData}
                  layout="vertical"
                  margin={{ top: 4, right: 18, left: 10, bottom: 0 }}
                >
                  <CartesianGrid stroke="rgba(148,163,209,0.08)" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    stroke="#8f9bb8"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={136}
                    stroke="#cbd5e1"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
                  <Bar dataKey="progress" name="Progress (%)" radius={[0, 8, 8, 0]} barSize={18}>
                    {projectData.map((entry, idx) => (
                      <Cell key={`cell_${idx}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="orbit-card flex flex-col justify-between rounded-2xl p-5">
          <div>
            <h2 className="font-display text-base font-semibold text-foreground">
              Activity Heatmap
            </h2>
            <p className="text-xs text-muted-foreground">
              12-week orbital cadence from focus logs, missions, and captured ideas
            </p>
          </div>

          <div className="my-5 overflow-x-auto pb-1">
            <div className="inline-flex gap-1.5">
              {heatmapColumns.map((col, colIdx) => (
                <div key={colIdx} className="flex flex-col gap-1.5">
                  {col.map((cell) => (
                    <div
                      key={cell.date}
                      title={cell.label}
                      className="size-4 rounded-[4px] border border-white/[0.04] transition-transform hover:scale-125"
                      style={{
                        backgroundColor: HEAT_LEVEL_COLORS[cell.level],
                        boxShadow:
                          cell.level >= 3 ? `0 0 8px -2px ${HEAT_LEVEL_COLORS[cell.level]}` : undefined,
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>12 weeks ago</span>
            <div className="flex items-center gap-1.5">
              <span>Less</span>
              {HEAT_LEVEL_COLORS.map((color, idx) => (
                <span
                  key={idx}
                  className="size-3 rounded-[3px]"
                  style={{ backgroundColor: color }}
                />
              ))}
              <span>More</span>
            </div>
            <span>Today</span>
          </div>
        </section>
      </div>
    </div>
  );
}

function SummaryTile({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: typeof TrendingUp;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="orbit-card orbit-card-hover flex items-center justify-between rounded-2xl p-5">
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-1.5 font-display text-2xl font-semibold text-foreground tabular-nums">
          {value}
        </p>
      </div>
      <span
        className="grid size-10 place-items-center rounded-xl border"
        style={{
          color,
          borderColor: `${color}40`,
          backgroundColor: `${color}18`,
        }}
      >
        <Icon className="size-5" />
      </span>
    </div>
  );
}
