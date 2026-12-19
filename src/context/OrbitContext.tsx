import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ACCENT_COLORS, DEFAULT_SETTINGS, IDEA_CATEGORY_META, PLANET_PALETTE, type FocusMode, type FocusSession, type Idea, type IdeaCategory, type Mission, type MissionPriority, type NotificationItem, type OrbitData, type OrbitRoute, type Project, type ProjectStatus, type UserSettings } from "@/types/orbit";
import { clearOrbitData, createEmptyOrbitData, ORBIT_STORAGE_KEY } from "@/utils/storage";
import { createSampleOrbitData } from "@/utils/sampleData";
import { useAuth } from "@/context/AuthContext";
import { dbClearNotifications, dbClearUserWorkspace, dbDeleteFocusSession, dbDeleteIdea, dbDeleteMission, dbDeleteProject, dbInsertFocusSession, dbInsertIdea, dbInsertMission, dbInsertNotification, dbInsertProject, dbMarkAllNotificationsRead, dbSeedOrbitData, dbUpdateIdea, dbUpdateMission, dbUpdateProject, dbUpdateSettings, fetchOrbitCloudData, type UserProfile } from "@/services/orbitDb";

export interface ProjectInput { name: string; description: string; category: string; progress: number; color: string; status: ProjectStatus; hasRing?: boolean; }
export interface MissionInput { title: string; description: string; priority: MissionPriority; dueDate: string; projectId: string | null; }
export interface IdeaInput { title: string; description: string; category: IdeaCategory; tags: string[]; linkedIdeaIds?: string[]; }
export interface QuickModalState { type: "project" | "mission" | "idea" | null; projectId?: string | null; mission?: Mission | null; idea?: Idea | null; project?: Project | null; }

interface OrbitContextValue {
  hydrated: boolean; syncing: boolean; syncError: string | null; profile: UserProfile | null; data: OrbitData; route: OrbitRoute; setRoute: (route: OrbitRoute) => void; selectedProjectId: string | null; setSelectedProjectId: (id: string | null) => void; commandOpen: boolean; setCommandOpen: (open: boolean) => void; quickModal: QuickModalState; openModal: (modal: QuickModalState) => void; closeModal: () => void; refreshFromCloud: () => Promise<void>;
  addProject: (input: ProjectInput) => Promise<Project | null>; updateProject: (id: string, patch: Partial<ProjectInput>) => Promise<void>; deleteProject: (id: string) => Promise<void>;
  addMission: (input: MissionInput) => Promise<Mission | null>; updateMission: (id: string, patch: Partial<MissionInput & { completed: boolean }>) => Promise<void>; toggleMission: (id: string) => Promise<void>; deleteMission: (id: string) => Promise<void>;
  addIdea: (input: IdeaInput) => Promise<Idea | null>; updateIdea: (id: string, patch: Partial<IdeaInput & { x: number; y: number }>) => Promise<void>; deleteIdea: (id: string) => Promise<void>; convertIdeaToProject: (ideaId: string) => Promise<Project | null>;
  logFocusSession: (mode: FocusMode, durationMinutes: number, label: string, projectId: string | null) => Promise<FocusSession | null>; deleteFocusSession: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>; clearNotifications: () => Promise<void>; unreadCount: number;
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>; removeSampleData: () => Promise<void>; restoreSampleData: () => Promise<void>; resetAllData: () => Promise<void>;
}

const OrbitContext = createContext<OrbitContextValue | null>(null);
const VALID_ROUTES = new Set<OrbitRoute>(["overview", "universe", "missions", "ideas", "focus", "analytics", "settings"]);

function readInitialRoute(): OrbitRoute {
  if (typeof window === "undefined") return "overview";
  const hash = window.location.hash.replace(/^#\/?/, "").toLowerCase() as OrbitRoute;
  return VALID_ROUTES.has(hash) ? hash : "overview";
}

function readLegacyLocalData(): OrbitData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ORBIT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OrbitData;
    if (!parsed || typeof parsed !== "object") return null;
    const hasRecords = (parsed.projects?.length ?? 0) > 0 || (parsed.missions?.length ?? 0) > 0 || (parsed.ideas?.length ?? 0) > 0 || (parsed.focusSessions?.length ?? 0) > 0;
    return hasRecords ? parsed : null;
  } catch { return null; }
}

function errMsg(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === "object" && err !== null && "message" in err && typeof err.message === "string") return err.message;
  return "Unexpected network error";
}

export function OrbitProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [hydrated, setHydrated] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [data, setData] = useState<OrbitData>(() => createEmptyOrbitData());
  const [route, setRouteState] = useState<OrbitRoute>("overview");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [quickModal, setQuickModal] = useState<QuickModalState>({ type: null });
  const userId = user?.id ?? null;

  const loadWorkspace = useCallback(async () => {
    if (!user || !userId) return;
    setSyncing(true);
    setSyncError(null);
    try {
      const meta = {
        email: user.email ?? null,
        name: (user.user_metadata?.["full_name"] as string | undefined) ?? (user.user_metadata?.["name"] as string | undefined) ?? (user.user_metadata?.["display_name"] as string | undefined) ?? null,
        avatarUrl: (user.user_metadata?.["avatar_url"] as string | undefined) ?? (user.user_metadata?.["picture"] as string | undefined) ?? null,
      };
      const cloud = await fetchOrbitCloudData(userId, meta);
      setProfile(cloud.profile);
      const isEmpty = cloud.data.projects.length === 0 && cloud.data.missions.length === 0 && cloud.data.ideas.length === 0 && cloud.data.focusSessions.length === 0;
      if (isEmpty && !cloud.migratedFromLocal) {
        const legacy = readLegacyLocalData();
        const seeded = await dbSeedOrbitData(userId, { ...(legacy ?? createSampleOrbitData()), settings: cloud.data.settings }, { markSample: !legacy, markMigrated: Boolean(legacy) });
        if (legacy) { clearOrbitData(); toast.success("Local workspace migrated", { description: "Your data is now synced in Supabase." }); }
        setData(seeded);
      } else setData(cloud.data);
    } catch (err) {
      const message = errMsg(err);
      setSyncError(message);
      toast.error("Failed to sync ORBIT data", { description: message });
    } finally { setSyncing(false); setHydrated(true); }
  }, [user, userId]);

  useEffect(() => { setRouteState(readInitialRoute()); void loadWorkspace(); }, [loadWorkspace]);
  const setRoute = useCallback((next: OrbitRoute) => { setRouteState(next); if (typeof window !== "undefined") window.history.replaceState(null, "", `#${next}`); }, []);
  useEffect(() => { const onHash = () => setRouteState(readInitialRoute()); window.addEventListener("hashchange", onHash); return () => window.removeEventListener("hashchange", onHash); }, []);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset["orbitAccent"] = data.settings.accent;
    root.dataset["orbitTheme"] = data.settings.theme;
    root.dataset["orbitAnimations"] = data.settings.animationsEnabled ? "on" : "off";
  }, [data.settings.accent, data.settings.theme, data.settings.animationsEnabled]);
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setCommandOpen((prev) => !prev); } };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const notify = useCallback(async (title: string, detail: string, kind: NotificationItem["kind"], toastType: "success" | "info" = "success") => {
    if (data.settings.notificationsEnabled) { if (toastType === "success") toast.success(title, { description: detail }); else toast.message(title, { description: detail }); }
    if (!userId || !data.settings.notificationsEnabled) return;
    try { const stored = await dbInsertNotification(userId, { title, detail, kind }); setData((prev) => ({ ...prev, notifications: [stored, ...prev.notifications].slice(0, 25) })); } catch { /* non-blocking */ }
  }, [userId, data.settings.notificationsEnabled]);

  const addProject = useCallback(async (input: ProjectInput): Promise<Project | null> => {
    if (!userId) return null;
    const nextRadius = data.projects.length + 1;
    try {
      const created = await dbInsertProject(userId, { name: input.name.trim(), description: input.description.trim(), category: input.category.trim() || "General", progress: Math.min(100, Math.max(0, Math.round(input.progress))), color: input.color || PLANET_PALETTE[0]!, status: input.status, orbitRadius: nextRadius, orbitSpeed: Math.max(0.35, Number((1.2 - (nextRadius - 1) * 0.11).toFixed(2))), planetSize: 17 + (data.projects.length % 4) * 2, hasRing: Boolean(input.hasRing) });
      setData((prev) => ({ ...prev, projects: [...prev.projects, created] }));
      void notify("Project launched", `${created.name} entered orbit.`, "project");
      return created;
    } catch (err) { toast.error("Could not create project", { description: errMsg(err) }); return null; }
  }, [userId, data.projects.length, notify]);

  const updateProject = useCallback(async (id: string, patch: Partial<ProjectInput>) => {
    const nextPatch = { ...patch, ...(typeof patch.progress === "number" ? { progress: Math.min(100, Math.max(0, Math.round(patch.progress))) } : {}) };
    if (typeof nextPatch.progress === "number" && nextPatch.progress === 100 && !nextPatch.status) nextPatch.status = "completed";
    const prevSnapshot = data.projects;
    setData((prev) => ({ ...prev, projects: prev.projects.map((p) => (p.id === id ? { ...p, ...nextPatch, updatedAt: new Date().toISOString() } : p)) }));
    try { const updated = await dbUpdateProject(id, nextPatch); setData((prev) => ({ ...prev, projects: prev.projects.map((p) => (p.id === id ? updated : p)) })); }
    catch (err) { setData((prev) => ({ ...prev, projects: prevSnapshot })); toast.error("Could not update project", { description: errMsg(err) }); }
  }, [data.projects]);

  const deleteProject = useCallback(async (id: string) => {
    try {
      await dbDeleteProject(id);
      setData((prev) => ({ ...prev, projects: prev.projects.filter((p) => p.id !== id).map((p, idx) => ({ ...p, orbitRadius: idx + 1 })), missions: prev.missions.map((m) => (m.projectId === id ? { ...m, projectId: null } : m)), ideas: prev.ideas.map((i) => (i.convertedProjectId === id ? { ...i, convertedProjectId: null } : i)) }));
      setSelectedProjectId((prev) => (prev === id ? null : prev));
      toast.success("Project removed from orbit");
    } catch (err) { toast.error("Could not delete project", { description: errMsg(err) }); }
  }, []);

  const addMission = useCallback(async (input: MissionInput): Promise<Mission | null> => {
    if (!userId) return null;
    try {
      const created = await dbInsertMission(userId, { title: input.title.trim(), description: input.description.trim(), priority: input.priority, dueDate: input.dueDate, projectId: input.projectId });
      setData((prev) => ({ ...prev, missions: [created, ...prev.missions] }));
      void notify("Mission queued", created.title, "mission");
      return created;
    } catch (err) { toast.error("Could not create mission", { description: errMsg(err) }); return null; }
  }, [userId, notify]);

  const updateMission = useCallback(async (id: string, patch: Partial<MissionInput & { completed: boolean }>) => {
    try {
      const existing = data.missions.find((m) => m.id === id);
      const completed = patch.completed !== undefined ? patch.completed : existing?.completed ?? false;
      const completedAt = completed ? (existing?.completedAt ?? new Date().toISOString()) : null;
      const updated = await dbUpdateMission(id, { ...(patch.title !== undefined ? { title: patch.title.trim() } : {}), ...(patch.description !== undefined ? { description: patch.description.trim() } : {}), ...(patch.priority !== undefined ? { priority: patch.priority } : {}), ...(patch.dueDate !== undefined ? { dueDate: patch.dueDate } : {}), ...(patch.projectId !== undefined ? { projectId: patch.projectId } : {}), completed, completedAt });
      setData((prev) => ({ ...prev, missions: prev.missions.map((m) => (m.id === id ? updated : m)) }));
      toast.success("Mission updated");
    } catch (err) { toast.error("Could not update mission", { description: errMsg(err) }); }
  }, [data.missions]);

  const toggleMission = useCallback(async (id: string) => {
    const target = data.missions.find((m) => m.id === id);
    if (!target) return;
    const completed = !target.completed;
    const completedAt = completed ? new Date().toISOString() : null;
    setData((prev) => ({ ...prev, missions: prev.missions.map((m) => (m.id === id ? { ...m, completed, completedAt } : m)) }));
    try { await dbUpdateMission(id, { completed, completedAt }); if (completed) void notify("Mission accomplished", target.title, "mission"); }
    catch (err) { setData((prev) => ({ ...prev, missions: prev.missions.map((m) => (m.id === id ? target : m)) })); toast.error("Failed to update mission", { description: errMsg(err) }); }
  }, [data.missions, notify]);

  const deleteMission = useCallback(async (id: string) => {
    try { await dbDeleteMission(id); setData((prev) => ({ ...prev, missions: prev.missions.filter((m) => m.id !== id) })); toast.success("Mission deleted"); }
    catch (err) { toast.error("Could not delete mission", { description: errMsg(err) }); }
  }, []);

  const addIdea = useCallback(async (input: IdeaInput): Promise<Idea | null> => {
    if (!userId) return null;
    const angle = (data.ideas.length * 137.5 * Math.PI) / 180;
    const dist = 18 + ((data.ideas.length * 11) % 24);
    const x = Math.min(84, Math.max(16, Math.round(50 + Math.cos(angle) * dist * 1.25)));
    const y = Math.min(78, Math.max(22, Math.round(50 + Math.sin(angle) * dist)));
    const meta = IDEA_CATEGORY_META[input.category];
    try {
      const created = await dbInsertIdea(userId, { title: input.title.trim(), description: input.description.trim(), category: input.category, tags: input.tags.map((t) => t.trim().toLowerCase()).filter(Boolean), color: meta.color, x, y, linkedIdeaIds: input.linkedIdeaIds ?? (data.ideas[0] ? [data.ideas[0].id] : []) });
      setData((prev) => ({ ...prev, ideas: [created, ...prev.ideas] }));
      void notify("Idea captured", `${created.title} added to the nebula.`, "idea");
      return created;
    } catch (err) { toast.error("Could not save idea", { description: errMsg(err) }); return null; }
  }, [userId, data.ideas, notify]);

  const updateIdea = useCallback(async (id: string, patch: Partial<IdeaInput & { x: number; y: number }>) => {
    try {
      const category = patch.category;
      const updated = await dbUpdateIdea(id, { ...(patch.title !== undefined ? { title: patch.title.trim() } : {}), ...(patch.description !== undefined ? { description: patch.description.trim() } : {}), ...(category !== undefined ? { category, color: IDEA_CATEGORY_META[category].color } : {}), ...(patch.tags !== undefined ? { tags: patch.tags.map((t) => t.trim().toLowerCase()).filter(Boolean) } : {}), ...(patch.linkedIdeaIds !== undefined ? { linkedIdeaIds: patch.linkedIdeaIds } : {}), ...(patch.x !== undefined ? { x: patch.x } : {}), ...(patch.y !== undefined ? { y: patch.y } : {}) });
      setData((prev) => ({ ...prev, ideas: prev.ideas.map((i) => (i.id === id ? updated : i)) }));
      toast.success("Idea updated");
    } catch (err) { toast.error("Could not update idea", { description: errMsg(err) }); }
  }, []);

  const deleteIdea = useCallback(async (id: string) => {
    try {
      await dbDeleteIdea(id);
      setData((prev) => ({ ...prev, ideas: prev.ideas.filter((i) => i.id !== id).map((i) => ({ ...i, linkedIdeaIds: i.linkedIdeaIds.filter((lid) => lid !== id) })) }));
      toast.success("Idea removed from nebula");
    } catch (err) { toast.error("Could not delete idea", { description: errMsg(err) }); }
  }, []);

  const convertIdeaToProject = useCallback(async (ideaId: string): Promise<Project | null> => {
    const idea = data.ideas.find((i) => i.id === ideaId);
    if (!idea) return null;
    const meta = IDEA_CATEGORY_META[idea.category];
    const project = await addProject({ name: idea.title, description: idea.description || `Launched from Idea Nebula (${meta.label}).`, category: meta.label, progress: 10, color: meta.color, status: "active", hasRing: false });
    if (!project) return null;
    try {
      await dbUpdateIdea(ideaId, { convertedProjectId: project.id });
      setData((prev) => ({ ...prev, ideas: prev.ideas.map((i) => (i.id === ideaId ? { ...i, convertedProjectId: project.id } : i)) }));
      toast.success("Converted to project", { description: `${idea.title} is now orbiting in Universe.` });
    } catch (err) { toast.error("Project created, but failed to link idea", { description: errMsg(err) }); }
    return project;
  }, [data.ideas, addProject]);

  const logFocusSession = useCallback(async (mode: FocusMode, durationMinutes: number, label: string, projectId: string | null): Promise<FocusSession | null> => {
    if (!userId) return null;
    try {
      const created = await dbInsertFocusSession(userId, { mode, durationMinutes: Math.max(1, Math.round(durationMinutes)), label: label.trim() || (mode === "focus" ? "Focus session" : "Recovery break"), projectId });
      setData((prev) => ({ ...prev, focusSessions: [created, ...prev.focusSessions] }));
      void notify(mode === "focus" ? "Focus orbit complete" : "Break complete", `${created.durationMinutes}m logged — ${created.label}`, "focus");
      return created;
    } catch (err) { toast.error("Could not save focus session", { description: errMsg(err) }); return null; }
  }, [userId, notify]);

  const deleteFocusSession = useCallback(async (id: string) => {
    try { await dbDeleteFocusSession(id); setData((prev) => ({ ...prev, focusSessions: prev.focusSessions.filter((s) => s.id !== id) })); toast.success("Session log removed"); }
    catch (err) { toast.error("Could not delete session log", { description: errMsg(err) }); }
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    if (!userId) return;
    setData((prev) => ({ ...prev, notifications: prev.notifications.map((n) => ({ ...n, read: true })) }));
    try { await dbMarkAllNotificationsRead(userId); } catch { /* ignore */ }
  }, [userId]);

  const clearNotifications = useCallback(async () => {
    if (!userId) return;
    setData((prev) => ({ ...prev, notifications: [] }));
    try { await dbClearNotifications(userId); } catch { /* ignore */ }
  }, [userId]);

  const updateSettings = useCallback(async (patch: Partial<UserSettings>) => {
    if (!userId) return;
    const prevSettings = data.settings;
    setData((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
    try { await dbUpdateSettings(userId, patch); if (patch.accent) toast.success(`Accent switched to ${ACCENT_COLORS[patch.accent].label}`); }
    catch (err) { setData((prev) => ({ ...prev, settings: prevSettings })); toast.error("Could not save settings", { description: errMsg(err) }); }
  }, [userId, data.settings]);

  const removeSampleData = useCallback(async () => {
    if (!userId) return;
    try { await dbClearUserWorkspace(userId); setData((prev) => createEmptyOrbitData(prev.settings)); setSelectedProjectId(null); toast.success("Sample data cleared"); }
    catch (err) { toast.error("Could not clear sample data", { description: errMsg(err) }); }
  }, [userId]);

  const restoreSampleData = useCallback(async () => {
    if (!userId) return;
    setSyncing(true);
    try { await dbClearUserWorkspace(userId); const seeded = await dbSeedOrbitData(userId, { ...createSampleOrbitData(), settings: data.settings }, { markSample: true, markMigrated: false }); setData(seeded); setSelectedProjectId(null); toast.success("Sample universe loaded into Supabase"); }
    catch (err) { toast.error("Could not load sample data", { description: errMsg(err) }); }
    finally { setSyncing(false); }
  }, [userId, data.settings]);

  const resetAllData = useCallback(async () => {
    if (!userId) return;
    try { await dbClearUserWorkspace(userId); await dbUpdateSettings(userId, { ...DEFAULT_SETTINGS, hasSampleData: false }); clearOrbitData(); setData(createEmptyOrbitData(DEFAULT_SETTINGS)); setSelectedProjectId(null); setRoute("overview"); toast.success("ORBIT workspace reset"); }
    catch (err) { toast.error("Could not reset workspace", { description: errMsg(err) }); }
  }, [userId, setRoute]);

  const openModal = useCallback((modal: QuickModalState) => setQuickModal(modal), []);
  const closeModal = useCallback(() => setQuickModal({ type: null }), []);
  const unreadCount = useMemo(() => data.notifications.filter((n) => !n.read).length, [data.notifications]);

  return (
    <OrbitContext.Provider value={{ hydrated, syncing, syncError, profile, data, route, setRoute, selectedProjectId, setSelectedProjectId, commandOpen, setCommandOpen, quickModal, openModal, closeModal, refreshFromCloud: loadWorkspace, addProject, updateProject, deleteProject, addMission, updateMission, toggleMission, deleteMission, addIdea, updateIdea, deleteIdea, convertIdeaToProject, logFocusSession, deleteFocusSession, markAllNotificationsRead, clearNotifications, unreadCount, updateSettings, removeSampleData, restoreSampleData, resetAllData }}>
      {children}
    </OrbitContext.Provider>
  );
}

export function useOrbit(): OrbitContextValue {
  const ctx = useContext(OrbitContext);
  if (!ctx) throw new Error("useOrbit must be used inside OrbitProvider");
  return ctx;
}
