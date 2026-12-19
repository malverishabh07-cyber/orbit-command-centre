import { motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Gauge,
  Orbit,
  Sparkles,
  Target,
  Timer,
} from "lucide-react";
import { useOrbit } from "@/context/OrbitContext";
import { PRIORITY_META } from "@/types/orbit";
import {
  buildRecentActivity,
  computeFocusStreak,
  computeProductivityScore,
  formatMinutes,
  formatRelativeTime,
} from "@/utils/metrics";
import { todayKey } from "@/utils/storage";

export function ProductivityStats() {
  const { data } = useOrbit();

  const activeProjects = data.projects.filter((p) => p.status === "active").length;
  const completedMissions = data.missions.filter((m) => m.completed).length;
  const pendingTasks = data.missions.filter((m) => !m.completed).length;
  const score = computeProductivityScore(data.projects, data.missions, data.focusSessions);

  const cards = [
    {
      label: "Active Projects",
      value: activeProjects,
      sub: `${data.projects.length} total in orbit`,
      icon: Orbit,
      color: "#a855f7",
    },
    {
      label: "Completed Missions",
      value: completedMissions,
      sub: `${Math.round(
        data.missions.length > 0 ? (completedMissions / data.missions.length) * 100 : 0,
      )}% completion rate`,
      icon: CheckCircle2,
      color: "#34d399",
    },
    {
      label: "Pending Tasks",
      value: pendingTasks,
      sub: `${data.missions.filter((m) => !m.completed && m.priority === "critical").length} critical priority`,
      icon: Target,
      color: "#22d3ee",
    },
    {
      label: "Productivity Score",
      value: `${score}%`,
      sub: "Live composite telemetry",
      icon: Gauge,
      color: "#60a5fa",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: idx * 0.05 }}
            className="orbit-card orbit-card-hover relative overflow-hidden rounded-2xl p-5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-6 -top-6 size-24 rounded-full opacity-20 blur-2xl"
              style={{ backgroundColor: card.color }}
            />
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">{card.label}</p>
                <p className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground tabular-nums">
                  {card.value}
                </p>
              </div>
              <span
                className="grid size-10 place-items-center rounded-xl border"
                style={{
                  borderColor: `${card.color}44`,
                  backgroundColor: `${card.color}1a`,
                  color: card.color,
                }}
              >
                <Icon className="size-5" />
              </span>
            </div>
            <p className="mt-3 text-[11px] text-muted-foreground">{card.sub}</p>
          </motion.div>
        );
      })}
    </div>
  );
}

export function TodaysMissionsCard() {
  const { data, toggleMission, setRoute, openModal } = useOrbit();
  const today = todayKey();

  const todays = data.missions
    .filter((m) => m.dueDate <= today)
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return PRIORITY_META[b.priority].rank - PRIORITY_META[a.priority].rank;
    })
    .slice(0, 5);

  return (
    <div className="orbit-card flex flex-col rounded-2xl p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="font-display text-base font-semibold text-foreground">
            Today&apos;s Missions
          </h2>
          <p className="text-xs text-muted-foreground">High-priority objectives due now</p>
        </div>
        <button
          type="button"
          onClick={() => setRoute("missions")}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-accent transition-colors hover:bg-white/[0.05]"
        >
          View all <ArrowUpRight className="size-3.5" />
        </button>
      </div>

      {todays.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border py-10 text-center">
          <Target className="size-6 text-muted-foreground/60" />
          <p className="mt-2 text-xs text-muted-foreground">No missions scheduled for today.</p>
          <button
            type="button"
            onClick={() => openModal({ type: "mission" })}
            className="mt-3 text-xs font-medium text-primary hover:underline"
          >
            + Queue a mission
          </button>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {todays.map((mission) => {
            const pri = PRIORITY_META[mission.priority];
            const project = data.projects.find((p) => p.id === mission.projectId);
            return (
              <li
                key={mission.id}
                className="flex items-start gap-3 rounded-xl border border-border bg-white/[0.02] p-3 transition-colors hover:border-primary/30"
              >
                <button
                  type="button"
                  onClick={() => toggleMission(mission.id)}
                  aria-label={mission.completed ? "Mark incomplete" : "Mark complete"}
                  className="mt-0.5 shrink-0 text-muted-foreground transition-colors hover:text-primary"
                >
                  {mission.completed ? (
                    <CheckCircle2 className="size-[18px] text-emerald-400" />
                  ) : (
                    <Circle className="size-[18px]" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate text-sm font-medium ${
                      mission.completed ? "text-muted-foreground line-through" : "text-foreground"
                    }`}
                  >
                    {mission.title}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                    <span
                      className="rounded-md border px-1.5 py-0.5 text-[10px] font-medium"
                      style={{
                        color: pri.color,
                        backgroundColor: pri.bg,
                        borderColor: pri.border,
                      }}
                    >
                      {pri.label}
                    </span>
                    <span className="text-muted-foreground">{mission.dueDate}</span>
                    {project && (
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <span
                          className="size-1.5 rounded-full"
                          style={{ backgroundColor: project.color }}
                        />
                        {project.name}
                      </span>
                    )}
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                    mission.completed
                      ? "bg-emerald-500/12 text-emerald-400"
                      : "bg-primary/12 text-primary"
                  }`}
                >
                  {mission.completed ? "Done" : "In Queue"}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function FocusStatsCard() {
  const { data, setRoute } = useOrbit();
  const focusSessions = data.focusSessions.filter((s) => s.mode === "focus");
  const totalMinutes = focusSessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const streak = computeFocusStreak(data.focusSessions);

  return (
    <div className="orbit-card flex flex-col rounded-2xl p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="font-display text-base font-semibold text-foreground">
            Focus Statistics
          </h2>
          <p className="text-xs text-muted-foreground">Deep work momentum across sessions</p>
        </div>
        <button
          type="button"
          onClick={() => setRoute("focus")}
          className="inline-flex items-center gap-1 rounded-lg bg-primary/14 px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/22"
        >
          Launch <ArrowUpRight className="size-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-xl border border-border bg-white/[0.025] p-3">
          <Clock className="size-4 text-accent" />
          <p className="mt-2 font-display text-lg font-semibold text-foreground tabular-nums">
            {formatMinutes(totalMinutes)}
          </p>
          <p className="text-[11px] text-muted-foreground">Total Focus</p>
        </div>
        <div className="rounded-xl border border-border bg-white/[0.025] p-3">
          <Timer className="size-4 text-primary" />
          <p className="mt-2 font-display text-lg font-semibold text-foreground tabular-nums">
            {focusSessions.length}
          </p>
          <p className="text-[11px] text-muted-foreground">Sessions</p>
        </div>
        <div className="rounded-xl border border-border bg-white/[0.025] p-3">
          <Flame className="size-4 text-amber-400" />
          <p className="mt-2 font-display text-lg font-semibold text-foreground tabular-nums">
            {streak}d
          </p>
          <p className="text-[11px] text-muted-foreground">Streak</p>
        </div>
      </div>

      {focusSessions.length > 0 && (
        <div className="mt-4 space-y-2 border-t border-border pt-3.5">
          <p className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
            Latest Sessions
          </p>
          {focusSessions.slice(0, 3).map((s) => (
            <div key={s.id} className="flex items-center justify-between text-xs">
              <span className="truncate text-foreground/90">{s.label}</span>
              <span className="shrink-0 pl-2 font-mono text-[11px] text-muted-foreground tabular-nums">
                {s.durationMinutes}m · {formatRelativeTime(s.completedAt)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function RecentActivityCard() {
  const { data } = useOrbit();
  const activity = buildRecentActivity(
    data.projects,
    data.missions,
    data.ideas,
    data.focusSessions,
    6,
  );

  const iconFor = (kind: (typeof activity)[number]["kind"]) => {
    switch (kind) {
      case "mission_completed":
        return CheckCircle2;
      case "project_created":
        return Orbit;
      case "idea_saved":
        return Sparkles;
      case "focus_completed":
        return Timer;
      default:
        return Activity;
    }
  };

  return (
    <div className="orbit-card flex flex-col rounded-2xl p-5">
      <div className="mb-4">
        <h2 className="font-display text-base font-semibold text-foreground">Recent Activity</h2>
        <p className="text-xs text-muted-foreground">Latest actions across your workspace</p>
      </div>

      {activity.length === 0 ? (
        <p className="py-10 text-center text-xs text-muted-foreground">
          Activity will stream here as you create projects, missions, and ideas.
        </p>
      ) : (
        <ul className="space-y-3">
          {activity.map((item) => {
            const Icon = iconFor(item.kind);
            return (
              <li key={item.id} className="flex items-start gap-3">
                <span
                  className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border"
                  style={{
                    color: item.color,
                    borderColor: `${item.color}38`,
                    backgroundColor: `${item.color}16`,
                  }}
                >
                  <Icon className="size-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-foreground">{item.title}</p>
                  <p className="text-[11px] text-muted-foreground">{item.subtitle}</p>
                </div>
                <span className="shrink-0 text-[10px] text-muted-foreground">
                  {formatRelativeTime(item.timestamp)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
