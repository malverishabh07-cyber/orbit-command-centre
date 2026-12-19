export type OrbitRoute =
  | "overview"
  | "universe"
  | "missions"
  | "ideas"
  | "focus"
  | "analytics"
  | "settings";

export type ProjectStatus = "active" | "paused" | "completed";
export type MissionPriority = "low" | "medium" | "high" | "critical";
export type MissionFilterView = "all" | "today" | "upcoming" | "completed";
export type IdeaCategory = "product" | "research" | "design" | "engineering" | "growth" | "personal";
export type FocusMode = "focus" | "shortBreak" | "longBreak";
export type AccentPreset = "purple" | "cyan" | "blue" | "emerald" | "rose";
export type OrbitTheme = "cosmos" | "nebula" | "void";

export interface Project {
  id: string;
  name: string;
  description: string;
  category: string;
  progress: number;
  color: string;
  status: ProjectStatus;
  orbitRadius: number;
  orbitSpeed: number;
  planetSize: number;
  hasRing?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  priority: MissionPriority;
  dueDate: string;
  completed: boolean;
  completedAt: string | null;
  projectId: string | null;
  createdAt: string;
}

export interface Idea {
  id: string;
  title: string;
  description: string;
  category: IdeaCategory;
  tags: string[];
  color: string;
  x: number;
  y: number;
  linkedIdeaIds: string[];
  createdAt: string;
  convertedProjectId: string | null;
}

export interface FocusSession {
  id: string;
  mode: FocusMode;
  durationMinutes: number;
  completedAt: string;
  projectId: string | null;
  label: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  read: boolean;
  kind: "mission" | "project" | "idea" | "focus" | "system";
}

export interface UserSettings {
  userName: string;
  accent: AccentPreset;
  theme: OrbitTheme;
  animationsEnabled: boolean;
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  focusDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  sidebarCollapsed: boolean;
}

export interface OrbitData {
  version: number;
  hasSampleData: boolean;
  projects: Project[];
  missions: Mission[];
  ideas: Idea[];
  focusSessions: FocusSession[];
  notifications: NotificationItem[];
  settings: UserSettings;
}

export interface ActivityItem {
  id: string;
  kind: "mission_completed" | "mission_created" | "project_created" | "idea_saved" | "focus_completed";
  title: string;
  subtitle: string;
  timestamp: string;
  color: string;
}

export const ACCENT_COLORS: Record<AccentPreset, { label: string; primary: string; secondary: string }> = {
  purple: { label: "Electric Purple", primary: "#a855f7", secondary: "#22d3ee" },
  cyan: { label: "Neon Cyan", primary: "#22d3ee", secondary: "#a855f7" },
  blue: { label: "Soft Blue", primary: "#60a5fa", secondary: "#22d3ee" },
  emerald: { label: "Ion Emerald", primary: "#34d399", secondary: "#22d3ee" },
  rose: { label: "Nova Rose", primary: "#f472b6", secondary: "#a855f7" },
};

export const PLANET_PALETTE = [
  "#a855f7",
  "#22d3ee",
  "#60a5fa",
  "#34d399",
  "#f472b6",
  "#f59e0b",
  "#818cf8",
  "#fb7185",
];

export const IDEA_CATEGORY_META: Record<
  IdeaCategory,
  { label: string; color: string; bg: string; border: string }
> = {
  product: { label: "Product", color: "#a855f7", bg: "rgba(168, 85, 247, 0.14)", border: "rgba(168, 85, 247, 0.35)" },
  research: { label: "Research", color: "#22d3ee", bg: "rgba(34, 211, 238, 0.14)", border: "rgba(34, 211, 238, 0.35)" },
  design: { label: "Design", color: "#f472b6", bg: "rgba(244, 114, 182, 0.14)", border: "rgba(244, 114, 182, 0.35)" },
  engineering: { label: "Engineering", color: "#60a5fa", bg: "rgba(96, 165, 250, 0.14)", border: "rgba(96, 165, 250, 0.35)" },
  growth: { label: "Growth", color: "#34d399", bg: "rgba(52, 211, 153, 0.14)", border: "rgba(52, 211, 153, 0.35)" },
  personal: { label: "Personal", color: "#f59e0b", bg: "rgba(245, 158, 11, 0.14)", border: "rgba(245, 158, 11, 0.35)" },
};

export const PRIORITY_META: Record<
  MissionPriority,
  { label: string; color: string; bg: string; border: string; rank: number }
> = {
  critical: { label: "Critical", color: "#fb7185", bg: "rgba(244, 63, 94, 0.14)", border: "rgba(244, 63, 94, 0.36)", rank: 4 },
  high: { label: "High", color: "#fbbf24", bg: "rgba(245, 158, 11, 0.14)", border: "rgba(245, 158, 11, 0.34)", rank: 3 },
  medium: { label: "Medium", color: "#60a5fa", bg: "rgba(96, 165, 250, 0.14)", border: "rgba(96, 165, 250, 0.32)", rank: 2 },
  low: { label: "Low", color: "#94a3b8", bg: "rgba(148, 163, 184, 0.12)", border: "rgba(148, 163, 184, 0.28)", rank: 1 },
};

export const DEFAULT_SETTINGS: UserSettings = {
  userName: "Commander",
  accent: "purple",
  theme: "cosmos",
  animationsEnabled: true,
  notificationsEnabled: true,
  soundEnabled: true,
  focusDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  sidebarCollapsed: false,
};
