import { DEFAULT_SETTINGS, type OrbitData, type UserSettings } from "@/types/orbit";
import { createSampleOrbitData } from "@/utils/sampleData";

export const ORBIT_STORAGE_KEY = "orbit_command_centre_v1";
const DATA_VERSION = 1;

export function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sanitizeSettings(raw: unknown): UserSettings {
  if (!isObject(raw)) return { ...DEFAULT_SETTINGS };
  return {
    userName:
      typeof raw["userName"] === "string" && raw["userName"].trim()
        ? raw["userName"].trim().slice(0, 40)
        : DEFAULT_SETTINGS.userName,
    accent:
      raw["accent"] === "purple" ||
      raw["accent"] === "cyan" ||
      raw["accent"] === "blue" ||
      raw["accent"] === "emerald" ||
      raw["accent"] === "rose"
        ? raw["accent"]
        : DEFAULT_SETTINGS.accent,
    theme:
      raw["theme"] === "cosmos" || raw["theme"] === "nebula" || raw["theme"] === "void"
        ? raw["theme"]
        : DEFAULT_SETTINGS.theme,
    animationsEnabled:
      typeof raw["animationsEnabled"] === "boolean"
        ? raw["animationsEnabled"]
        : DEFAULT_SETTINGS.animationsEnabled,
    notificationsEnabled:
      typeof raw["notificationsEnabled"] === "boolean"
        ? raw["notificationsEnabled"]
        : DEFAULT_SETTINGS.notificationsEnabled,
    soundEnabled:
      typeof raw["soundEnabled"] === "boolean" ? raw["soundEnabled"] : DEFAULT_SETTINGS.soundEnabled,
    focusDuration:
      typeof raw["focusDuration"] === "number" && Number.isFinite(raw["focusDuration"])
        ? Math.min(120, Math.max(1, Math.round(raw["focusDuration"])))
        : DEFAULT_SETTINGS.focusDuration,
    shortBreakDuration:
      typeof raw["shortBreakDuration"] === "number" && Number.isFinite(raw["shortBreakDuration"])
        ? Math.min(30, Math.max(1, Math.round(raw["shortBreakDuration"])))
        : DEFAULT_SETTINGS.shortBreakDuration,
    longBreakDuration:
      typeof raw["longBreakDuration"] === "number" && Number.isFinite(raw["longBreakDuration"])
        ? Math.min(60, Math.max(5, Math.round(raw["longBreakDuration"])))
        : DEFAULT_SETTINGS.longBreakDuration,
    sidebarCollapsed:
      typeof raw["sidebarCollapsed"] === "boolean"
        ? raw["sidebarCollapsed"]
        : DEFAULT_SETTINGS.sidebarCollapsed,
  };
}

export function createEmptyOrbitData(settings?: Partial<UserSettings>): OrbitData {
  return {
    version: DATA_VERSION,
    hasSampleData: false,
    projects: [],
    missions: [],
    ideas: [],
    focusSessions: [],
    notifications: [
      {
        id: createId("ntf"),
        title: "ORBIT online",
        detail: "Your clean workspace is ready. Create your first project or mission.",
        timestamp: new Date().toISOString(),
        read: false,
        kind: "system",
      },
    ],
    settings: { ...DEFAULT_SETTINGS, ...settings },
  };
}

export function loadOrbitData(): OrbitData {
  if (typeof window === "undefined") return createSampleOrbitData();
  try {
    const raw = window.localStorage.getItem(ORBIT_STORAGE_KEY);
    if (!raw) {
      const sample = createSampleOrbitData();
      saveOrbitData(sample);
      return sample;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isObject(parsed)) throw new Error("Invalid ORBIT payload");
    return {
      version: DATA_VERSION,
      hasSampleData: Boolean(parsed["hasSampleData"]),
      projects: Array.isArray(parsed["projects"]) ? (parsed["projects"] as OrbitData["projects"]) : [],
      missions: Array.isArray(parsed["missions"]) ? (parsed["missions"] as OrbitData["missions"]) : [],
      ideas: Array.isArray(parsed["ideas"]) ? (parsed["ideas"] as OrbitData["ideas"]) : [],
      focusSessions: Array.isArray(parsed["focusSessions"])
        ? (parsed["focusSessions"] as OrbitData["focusSessions"])
        : [],
      notifications: Array.isArray(parsed["notifications"])
        ? (parsed["notifications"] as OrbitData["notifications"])
        : [],
      settings: sanitizeSettings(parsed["settings"]),
    };
  } catch {
    const fallback = createSampleOrbitData();
    try {
      window.localStorage.setItem(ORBIT_STORAGE_KEY, JSON.stringify(fallback));
    } catch {
      // ignore
    }
    return fallback;
  }
}

export function saveOrbitData(data: OrbitData): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(ORBIT_STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function clearOrbitData(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ORBIT_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function todayKey(): string {
  return toDateKey(new Date());
}
