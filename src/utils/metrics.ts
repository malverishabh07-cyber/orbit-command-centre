import type { ActivityItem, FocusSession, Idea, Mission, Project } from "@/types/orbit";
import { toDateKey } from "@/utils/storage";

export function formatMinutes(totalMinutes: number): string {
  if (totalMinutes < 60) return `${totalMinutes}m`;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins === 0 ? `${hours}h` : `${hours}h ${mins}m`;
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return "just now";
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function getGreeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 5) return "Late night telemetry";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 21) return "Good evening";
  return "Good night";
}

export function getMotivationalMessage(score: number): string {
  if (score >= 85) return "Peak orbital velocity. Every system is firing in sync.";
  if (score >= 65) return "Strong trajectory today. Lock in one more deep-work pass.";
  if (score >= 40) return "Momentum is building. Clear a high-priority mission next.";
  if (score > 0) return "Steady ignition. Small completed orbits compound fast.";
  return "Quiet sector. Launch your first mission to start the telemetry.";
}

export function computeFocusStreak(sessions: FocusSession[]): number {
  const focusDays = new Set<string>();
  for (const s of sessions) {
    if (s.mode !== "focus") continue;
    focusDays.add(toDateKey(new Date(s.completedAt)));
  }
  if (focusDays.size === 0) return 0;
  let streak = 0;
  const cursor = new Date();
  if (!focusDays.has(toDateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (focusDays.has(toDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function computeProductivityScore(
  projects: Project[],
  missions: Mission[],
  sessions: FocusSession[],
): number {
  const totalMissions = missions.length;
  const completedMissions = missions.filter((m) => m.completed).length;
  const missionRatio = totalMissions > 0 ? completedMissions / totalMissions : 0;
  const avgProjectProgress =
    projects.length > 0 ? projects.reduce((sum, p) => sum + p.progress, 0) / (projects.length * 100) : 0;
  const sevenDaysAgo = Date.now() - 7 * 86400000;
  const recentFocusMinutes = sessions
    .filter((s) => s.mode === "focus" && new Date(s.completedAt).getTime() >= sevenDaysAgo)
    .reduce((sum, s) => sum + s.durationMinutes, 0);
  const focusRatio = Math.min(1, recentFocusMinutes / 300);
  if (totalMissions === 0 && projects.length === 0 && recentFocusMinutes === 0) return 0;
  return Math.round((missionRatio * 0.4 + avgProjectProgress * 0.3 + focusRatio * 0.3) * 100);
}

export interface WeeklyBarPoint {
  day: string;
  date: string;
  focusMinutes: number;
  missionsCompleted: number;
}

export function buildWeeklyActivity(missions: Mission[], sessions: FocusSession[]): WeeklyBarPoint[] {
  const points: WeeklyBarPoint[] = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = toDateKey(d);
    const dayLabel = d.toLocaleDateString(undefined, { weekday: "short" });
    const focusMinutes = sessions
      .filter((s) => s.mode === "focus" && toDateKey(new Date(s.completedAt)) === key)
      .reduce((sum, s) => sum + s.durationMinutes, 0);
    const missionsCompleted = missions.filter(
      (m) => m.completed && m.completedAt && toDateKey(new Date(m.completedAt)) === key,
    ).length;
    points.push({ day: dayLabel, date: key, focusMinutes, missionsCompleted });
  }
  return points;
}

export interface ProductivityTrendPoint {
  label: string;
  score: number;
  focusMinutes: number;
}

export function buildProductivityTrend(
  missions: Mission[],
  sessions: FocusSession[],
): ProductivityTrendPoint[] {
  const points: ProductivityTrendPoint[] = [];
  for (let i = 13; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = toDateKey(d);
    const label = d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const focusMinutes = sessions
      .filter((s) => s.mode === "focus" && toDateKey(new Date(s.completedAt)) === key)
      .reduce((sum, s) => sum + s.durationMinutes, 0);
    const completed = missions.filter(
      (m) => m.completed && m.completedAt && toDateKey(new Date(m.completedAt)) === key,
    ).length;
    points.push({ label, score: Math.min(100, Math.round(focusMinutes * 0.9 + completed * 26)), focusMinutes });
  }
  return points;
}

export interface HeatmapCell {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  label: string;
}

export function buildActivityHeatmap(
  missions: Mission[],
  sessions: FocusSession[],
  ideas: Idea[],
  weeks = 12,
): HeatmapCell[] {
  const counts = new Map<string, number>();
  for (const s of sessions) {
    if (s.mode !== "focus") continue;
    const key = toDateKey(new Date(s.completedAt));
    counts.set(key, (counts.get(key) ?? 0) + Math.max(1, Math.round(s.durationMinutes / 25)));
  }
  for (const m of missions) {
    if (m.completed && m.completedAt) {
      const key = toDateKey(new Date(m.completedAt));
      counts.set(key, (counts.get(key) ?? 0) + 2);
    }
  }
  for (const idea of ideas) {
    const key = toDateKey(new Date(idea.createdAt));
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const totalDays = weeks * 7;
  const cells: HeatmapCell[] = [];
  for (let i = totalDays - 1; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = toDateKey(d);
    const count = counts.get(key) ?? 0;
    const level: 0 | 1 | 2 | 3 | 4 = count === 0 ? 0 : count <= 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4;
    cells.push({
      date: key,
      count,
      level,
      label: `${d.toLocaleDateString(undefined, { month: "short", day: "numeric" })}: ${count} activity pts`,
    });
  }
  return cells;
}

export function buildRecentActivity(
  projects: Project[],
  missions: Mission[],
  ideas: Idea[],
  sessions: FocusSession[],
  limit = 7,
): ActivityItem[] {
  const items: ActivityItem[] = [];
  for (const m of missions) {
    if (m.completed && m.completedAt) {
      items.push({ id: `act_mc_${m.id}`, kind: "mission_completed", title: m.title, subtitle: "Mission completed", timestamp: m.completedAt, color: "#34d399" });
    } else {
      items.push({ id: `act_mn_${m.id}`, kind: "mission_created", title: m.title, subtitle: "Mission queued", timestamp: m.createdAt, color: "#60a5fa" });
    }
  }
  for (const p of projects) {
    items.push({ id: `act_pr_${p.id}`, kind: "project_created", title: p.name, subtitle: `Project launched · ${p.progress}%`, timestamp: p.createdAt, color: p.color });
  }
  for (const idea of ideas) {
    items.push({ id: `act_id_${idea.id}`, kind: "idea_saved", title: idea.title, subtitle: "Idea captured in Nebula", timestamp: idea.createdAt, color: idea.color });
  }
  for (const s of sessions.slice(0, 10)) {
    if (s.mode !== "focus") continue;
    items.push({ id: `act_fc_${s.id}`, kind: "focus_completed", title: s.label || "Focus session", subtitle: `${s.durationMinutes}m deep work`, timestamp: s.completedAt, color: "#a855f7" });
  }
  return items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, limit);
}
