import {
  DEFAULT_SETTINGS,
  IDEA_CATEGORY_META,
  type FocusMode,
  type FocusSession,
  type Idea,
  type IdeaCategory,
  type Mission,
  type MissionPriority,
  type NotificationItem,
  type OrbitData,
  type Project,
  type ProjectStatus,
  type UserSettings,
} from "@/types/orbit";
import type { Database } from "@/integrations/supabase/types";
import { getOrbitSupabase } from "@/services/supabaseClient";

type ProjectRow = Database["public"]["Tables"]["orbit_projects"]["Row"];
type MissionRow = Database["public"]["Tables"]["orbit_missions"]["Row"];
type IdeaRow = Database["public"]["Tables"]["orbit_ideas"]["Row"];
type FocusRow = Database["public"]["Tables"]["orbit_focus_sessions"]["Row"];
type SettingsRow = Database["public"]["Tables"]["orbit_user_settings"]["Row"];
type NotificationRow = Database["public"]["Tables"]["orbit_notifications"]["Row"];

export interface UserProfile {
  id: string;
  username: string;
  email: string | null;
  avatarUrl: string | null;
}

function mapProject(row: ProjectRow): Project {
  return { id: row.id, name: row.name, description: row.description, category: row.category, color: row.color, progress: row.progress, status: row.status as ProjectStatus, orbitRadius: row.orbit_radius, orbitSpeed: Number(row.orbit_speed), planetSize: row.planet_size, hasRing: row.has_ring, createdAt: row.created_at, updatedAt: row.updated_at };
}
function mapMission(row: MissionRow): Mission {
  return { id: row.id, projectId: row.project_id, title: row.title, description: row.description, priority: row.priority as MissionPriority, dueDate: row.due_date, completed: row.completed, completedAt: row.completed_at, createdAt: row.created_at };
}
function mapIdea(row: IdeaRow): Idea {
  const category = (row.category as IdeaCategory) in IDEA_CATEGORY_META ? (row.category as IdeaCategory) : "product";
  return { id: row.id, title: row.title, description: row.description, category, tags: row.tags ?? [], color: row.color || IDEA_CATEGORY_META[category].color, x: Number(row.pos_x), y: Number(row.pos_y), linkedIdeaIds: row.linked_idea_ids ?? [], convertedProjectId: row.converted_project_id, createdAt: row.created_at };
}
function mapFocus(row: FocusRow): FocusSession {
  return { id: row.id, projectId: row.project_id, mode: row.mode as FocusMode, durationMinutes: row.duration_minutes, label: row.label, completedAt: row.completed_at };
}
function mapSettings(row: SettingsRow): UserSettings {
  return { userName: row.username || DEFAULT_SETTINGS.userName, accent: row.accent_color as UserSettings["accent"], theme: row.theme as UserSettings["theme"], animationsEnabled: row.animations_enabled, notificationsEnabled: row.notifications_enabled, soundEnabled: row.sound_enabled, focusDuration: row.focus_duration, shortBreakDuration: row.short_break_duration, longBreakDuration: row.long_break_duration, sidebarCollapsed: row.sidebar_collapsed };
}
function mapNotification(row: NotificationRow): NotificationItem {
  return { id: row.id, title: row.title, detail: row.detail, timestamp: row.created_at, read: row.read, kind: row.kind as NotificationItem["kind"] };
}
function requireClient() {
  const client = getOrbitSupabase();
  if (!client) throw new Error("Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.");
  return client;
}

export async function ensureProfileAndSettings(
  userId: string,
  meta: { email?: string | null; name?: string | null; avatarUrl?: string | null },
): Promise<{ profile: UserProfile; settingsRow: SettingsRow }> {
  const client = requireClient();
  const fallbackName = meta.name?.trim() || (meta.email ? meta.email.split("@")[0] ?? "Commander" : "Commander");

  const { data: existingProfile } = await client.from("profiles").select("id, display_name, username, email, avatar_url").eq("id", userId).maybeSingle();
  let profile: UserProfile;
  if (!existingProfile) {
    const { data: inserted } = await client.from("profiles").upsert({ id: userId, display_name: fallbackName, username: fallbackName, email: meta.email ?? null, avatar_url: meta.avatarUrl ?? null }, { onConflict: "id" }).select("id, display_name, username, email, avatar_url").single();
    profile = { id: userId, username: inserted?.username || inserted?.display_name || fallbackName, email: inserted?.email ?? meta.email ?? null, avatarUrl: inserted?.avatar_url ?? meta.avatarUrl ?? null };
  } else {
    profile = { id: existingProfile.id, username: existingProfile.username || existingProfile.display_name || fallbackName, email: existingProfile.email ?? meta.email ?? null, avatarUrl: existingProfile.avatar_url ?? meta.avatarUrl ?? null };
  }

  const { data: existingSettings } = await client.from("orbit_user_settings").select("*").eq("user_id", userId).maybeSingle();
  if (existingSettings) return { profile, settingsRow: existingSettings };
  const { data: createdSettings, error } = await client.from("orbit_user_settings").upsert({ user_id: userId, username: profile.username }, { onConflict: "user_id" }).select("*").single();
  if (error || !createdSettings) throw error ?? new Error("Failed to initialize user settings.");
  return { profile, settingsRow: createdSettings };
}

export async function fetchOrbitCloudData(
  userId: string,
  meta: { email?: string | null; name?: string | null; avatarUrl?: string | null },
): Promise<{ data: OrbitData; profile: UserProfile; migratedFromLocal: boolean }> {
  const client = requireClient();
  const { profile, settingsRow } = await ensureProfileAndSettings(userId, meta);
  const [projectsRes, missionsRes, ideasRes, focusRes, notifRes] = await Promise.all([
    client.from("orbit_projects").select("*").eq("user_id", userId).order("orbit_radius", { ascending: true }),
    client.from("orbit_missions").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    client.from("orbit_ideas").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    client.from("orbit_focus_sessions").select("*").eq("user_id", userId).order("completed_at", { ascending: false }).limit(200),
    client.from("orbit_notifications").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(25),
  ]);
  if (projectsRes.error) throw projectsRes.error;
  if (missionsRes.error) throw missionsRes.error;
  if (ideasRes.error) throw ideasRes.error;
  if (focusRes.error) throw focusRes.error;
  if (notifRes.error) throw notifRes.error;

  return {
    profile,
    migratedFromLocal: settingsRow.migrated_from_local,
    data: {
      version: 1,
      hasSampleData: settingsRow.has_sample_data,
      projects: (projectsRes.data ?? []).map(mapProject),
      missions: (missionsRes.data ?? []).map(mapMission),
      ideas: (ideasRes.data ?? []).map(mapIdea),
      focusSessions: (focusRes.data ?? []).map(mapFocus),
      notifications: (notifRes.data ?? []).map(mapNotification),
      settings: mapSettings(settingsRow),
    },
  };
}

export async function dbInsertProject(userId: string, input: Omit<Project, "id" | "createdAt" | "updatedAt">): Promise<Project> {
  const client = requireClient();
  const { data, error } = await client.from("orbit_projects").insert({ user_id: userId, name: input.name, description: input.description, category: input.category, color: input.color, progress: input.progress, status: input.status, orbit_radius: input.orbitRadius, orbit_speed: input.orbitSpeed, planet_size: input.planetSize, has_ring: Boolean(input.hasRing) }).select("*").single();
  if (error || !data) throw error ?? new Error("Failed to create project");
  return mapProject(data);
}

export async function dbUpdateProject(id: string, patch: Partial<{ name: string; description: string; category: string; color: string; progress: number; status: ProjectStatus; hasRing: boolean }>): Promise<Project> {
  const client = requireClient();
  const payload: Database["public"]["Tables"]["orbit_projects"]["Update"] = {};
  if (patch.name !== undefined) payload.name = patch.name;
  if (patch.description !== undefined) payload.description = patch.description;
  if (patch.category !== undefined) payload.category = patch.category;
  if (patch.color !== undefined) payload.color = patch.color;
  if (patch.progress !== undefined) payload.progress = patch.progress;
  if (patch.status !== undefined) payload.status = patch.status;
  if (patch.hasRing !== undefined) payload.has_ring = patch.hasRing;
  const { data, error } = await client.from("orbit_projects").update(payload).eq("id", id).select("*").single();
  if (error || !data) throw error ?? new Error("Failed to update project");
  return mapProject(data);
}

export async function dbDeleteProject(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("orbit_projects").delete().eq("id", id);
  if (error) throw error;
}

export async function dbInsertMission(userId: string, input: Omit<Mission, "id" | "createdAt" | "completed" | "completedAt">): Promise<Mission> {
  const client = requireClient();
  const { data, error } = await client.from("orbit_missions").insert({ user_id: userId, project_id: input.projectId, title: input.title, description: input.description, priority: input.priority, due_date: input.dueDate, completed: false, completed_at: null }).select("*").single();
  if (error || !data) throw error ?? new Error("Failed to create mission");
  return mapMission(data);
}

export async function dbUpdateMission(id: string, patch: Partial<{ title: string; description: string; priority: MissionPriority; dueDate: string; projectId: string | null; completed: boolean; completedAt: string | null }>): Promise<Mission> {
  const client = requireClient();
  const payload: Database["public"]["Tables"]["orbit_missions"]["Update"] = {};
  if (patch.title !== undefined) payload.title = patch.title;
  if (patch.description !== undefined) payload.description = patch.description;
  if (patch.priority !== undefined) payload.priority = patch.priority;
  if (patch.dueDate !== undefined) payload.due_date = patch.dueDate;
  if (patch.projectId !== undefined) payload.project_id = patch.projectId;
  if (patch.completed !== undefined) payload.completed = patch.completed;
  if (patch.completedAt !== undefined) payload.completed_at = patch.completedAt;
  const { data, error } = await client.from("orbit_missions").update(payload).eq("id", id).select("*").single();
  if (error || !data) throw error ?? new Error("Failed to update mission");
  return mapMission(data);
}

export async function dbDeleteMission(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("orbit_missions").delete().eq("id", id);
  if (error) throw error;
}

export async function dbInsertIdea(userId: string, input: Omit<Idea, "id" | "createdAt" | "convertedProjectId">): Promise<Idea> {
  const client = requireClient();
  const { data, error } = await client.from("orbit_ideas").insert({ user_id: userId, title: input.title, description: input.description, category: input.category, tags: input.tags, color: input.color, pos_x: input.x, pos_y: input.y, linked_idea_ids: input.linkedIdeaIds }).select("*").single();
  if (error || !data) throw error ?? new Error("Failed to capture idea");
  return mapIdea(data);
}

export async function dbUpdateIdea(id: string, patch: Partial<{ title: string; description: string; category: IdeaCategory; tags: string[]; color: string; x: number; y: number; linkedIdeaIds: string[]; convertedProjectId: string | null }>): Promise<Idea> {
  const client = requireClient();
  const payload: Database["public"]["Tables"]["orbit_ideas"]["Update"] = {};
  if (patch.title !== undefined) payload.title = patch.title;
  if (patch.description !== undefined) payload.description = patch.description;
  if (patch.category !== undefined) payload.category = patch.category;
  if (patch.tags !== undefined) payload.tags = patch.tags;
  if (patch.color !== undefined) payload.color = patch.color;
  if (patch.x !== undefined) payload.pos_x = patch.x;
  if (patch.y !== undefined) payload.pos_y = patch.y;
  if (patch.linkedIdeaIds !== undefined) payload.linked_idea_ids = patch.linkedIdeaIds;
  if (patch.convertedProjectId !== undefined) payload.converted_project_id = patch.convertedProjectId;
  const { data, error } = await client.from("orbit_ideas").update(payload).eq("id", id).select("*").single();
  if (error || !data) throw error ?? new Error("Failed to update idea");
  return mapIdea(data);
}

export async function dbDeleteIdea(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("orbit_ideas").delete().eq("id", id);
  if (error) throw error;
}

export async function dbInsertFocusSession(userId: string, input: { mode: FocusMode; durationMinutes: number; label: string; projectId: string | null; completedAt?: string }): Promise<FocusSession> {
  const client = requireClient();
  const { data, error } = await client.from("orbit_focus_sessions").insert({ user_id: userId, mode: input.mode, duration_minutes: input.durationMinutes, label: input.label, project_id: input.projectId, completed: true, completed_at: input.completedAt ?? new Date().toISOString() }).select("*").single();
  if (error || !data) throw error ?? new Error("Failed to log focus session");
  return mapFocus(data);
}

export async function dbDeleteFocusSession(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("orbit_focus_sessions").delete().eq("id", id);
  if (error) throw error;
}

export async function dbInsertNotification(userId: string, item: Omit<NotificationItem, "id" | "timestamp" | "read">): Promise<NotificationItem> {
  const client = requireClient();
  const { data, error } = await client.from("orbit_notifications").insert({ user_id: userId, title: item.title, detail: item.detail, kind: item.kind, read: false }).select("*").single();
  if (error || !data) throw error ?? new Error("Failed to store notification");
  return mapNotification(data);
}

export async function dbMarkAllNotificationsRead(userId: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("orbit_notifications").update({ read: true }).eq("user_id", userId).eq("read", false);
  if (error) throw error;
}

export async function dbClearNotifications(userId: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("orbit_notifications").delete().eq("user_id", userId);
  if (error) throw error;
}

export async function dbUpdateSettings(userId: string, patch: Partial<UserSettings> & { hasSampleData?: boolean; migratedFromLocal?: boolean }): Promise<void> {
  const client = requireClient();
  const payload: Database["public"]["Tables"]["orbit_user_settings"]["Update"] = {};
  if (patch.userName !== undefined) payload.username = patch.userName;
  if (patch.accent !== undefined) payload.accent_color = patch.accent;
  if (patch.theme !== undefined) payload.theme = patch.theme;
  if (patch.animationsEnabled !== undefined) payload.animations_enabled = patch.animationsEnabled;
  if (patch.notificationsEnabled !== undefined) payload.notifications_enabled = patch.notificationsEnabled;
  if (patch.soundEnabled !== undefined) payload.sound_enabled = patch.soundEnabled;
  if (patch.focusDuration !== undefined) payload.focus_duration = patch.focusDuration;
  if (patch.shortBreakDuration !== undefined) payload.short_break_duration = patch.shortBreakDuration;
  if (patch.longBreakDuration !== undefined) payload.long_break_duration = patch.longBreakDuration;
  if (patch.sidebarCollapsed !== undefined) payload.sidebar_collapsed = patch.sidebarCollapsed;
  if (patch.hasSampleData !== undefined) payload.has_sample_data = patch.hasSampleData;
  if (patch.migratedFromLocal !== undefined) payload.migrated_from_local = patch.migratedFromLocal;
  const { error } = await client.from("orbit_user_settings").update(payload).eq("user_id", userId);
  if (error) throw error;
  if (patch.userName !== undefined) {
    await client.from("profiles").update({ username: patch.userName, display_name: patch.userName }).eq("id", userId);
  }
}

export async function dbClearUserWorkspace(userId: string): Promise<void> {
  const client = requireClient();
  await Promise.all([
    client.from("orbit_missions").delete().eq("user_id", userId),
    client.from("orbit_ideas").delete().eq("user_id", userId),
    client.from("orbit_focus_sessions").delete().eq("user_id", userId),
    client.from("orbit_notifications").delete().eq("user_id", userId),
  ]);
  await client.from("orbit_projects").delete().eq("user_id", userId);
  await client.from("orbit_user_settings").update({ has_sample_data: false }).eq("user_id", userId);
}

export async function dbSeedOrbitData(userId: string, source: OrbitData, options: { markSample: boolean; markMigrated: boolean }): Promise<OrbitData> {
  const client = requireClient();
  const projectMap = new Map<string, string>();
  const insertedProjects: Project[] = [];
  for (const [idx, p] of source.projects.entries()) {
    const { data, error } = await client.from("orbit_projects").insert({ user_id: userId, name: p.name, description: p.description, category: p.category, color: p.color, progress: p.progress, status: p.status, orbit_radius: p.orbitRadius || idx + 1, orbit_speed: p.orbitSpeed || 1, planet_size: p.planetSize || 20, has_ring: Boolean(p.hasRing), created_at: p.createdAt }).select("*").single();
    if (error || !data) throw error ?? new Error("Failed migrating project");
    projectMap.set(p.id, data.id);
    insertedProjects.push(mapProject(data));
  }
  let insertedMissions: Mission[] = [];
  if (source.missions.length > 0) {
    const { data, error } = await client.from("orbit_missions").insert(source.missions.map((m) => ({ user_id: userId, project_id: m.projectId ? projectMap.get(m.projectId) ?? null : null, title: m.title, description: m.description, priority: m.priority, due_date: m.dueDate, completed: m.completed, completed_at: m.completedAt, created_at: m.createdAt }))).select("*");
    if (error) throw error;
    insertedMissions = (data ?? []).map(mapMission);
  }
  const ideaMap = new Map<string, string>();
  const insertedIdeasRaw: Array<{ old: Idea; row: IdeaRow }> = [];
  for (const idea of source.ideas) {
    const { data, error } = await client.from("orbit_ideas").insert({ user_id: userId, title: idea.title, description: idea.description, category: idea.category, tags: idea.tags, color: idea.color, pos_x: idea.x, pos_y: idea.y, linked_idea_ids: [], converted_project_id: idea.convertedProjectId ? projectMap.get(idea.convertedProjectId) ?? null : null, created_at: idea.createdAt }).select("*").single();
    if (error || !data) throw error ?? new Error("Failed migrating idea");
    ideaMap.set(idea.id, data.id);
    insertedIdeasRaw.push({ old: idea, row: data });
  }
  const insertedIdeas: Idea[] = [];
  for (const entry of insertedIdeasRaw) {
    const mappedLinks = entry.old.linkedIdeaIds.map((oldId) => ideaMap.get(oldId)).filter((v): v is string => Boolean(v));
    if (mappedLinks.length > 0) {
      const { data } = await client.from("orbit_ideas").update({ linked_idea_ids: mappedLinks }).eq("id", entry.row.id).select("*").single();
      insertedIdeas.push(mapIdea(data ?? { ...entry.row, linked_idea_ids: mappedLinks }));
    } else {
      insertedIdeas.push(mapIdea(entry.row));
    }
  }
  let insertedFocus: FocusSession[] = [];
  if (source.focusSessions.length > 0) {
    const { data, error } = await client.from("orbit_focus_sessions").insert(source.focusSessions.map((s) => ({ user_id: userId, project_id: s.projectId ? projectMap.get(s.projectId) ?? null : null, mode: s.mode, duration_minutes: s.durationMinutes, completed: true, label: s.label, completed_at: s.completedAt }))).select("*");
    if (error) throw error;
    insertedFocus = (data ?? []).map(mapFocus);
  }
  const { data: notifData } = await client.from("orbit_notifications").insert({ user_id: userId, title: options.markMigrated ? "Local workspace synced" : "Sample universe launched", detail: options.markMigrated ? `Synced ${insertedProjects.length} projects, ${insertedMissions.length} missions, and ${insertedIdeas.length} ideas to your cloud account.` : "Explore your orbiting planets, missions, and focus telemetry. Remove sample data anytime in Settings.", kind: "system", read: false }).select("*").single();
  await client.from("orbit_user_settings").update({ has_sample_data: options.markSample, ...(options.markMigrated ? { migrated_from_local: true } : {}) }).eq("user_id", userId);
  return {
    version: 1,
    hasSampleData: options.markSample,
    projects: insertedProjects,
    missions: insertedMissions,
    ideas: insertedIdeas,
    focusSessions: insertedFocus.sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()),
    notifications: notifData ? [mapNotification(notifData)] : [],
    settings: source.settings,
  };
}
