import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  CheckCircle2,
  Circle,
  Pencil,
  Plus,
  Search,
  Target,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useOrbit } from "@/context/OrbitContext";
import {
  PRIORITY_META,
  type Mission,
  type MissionFilterView,
  type MissionPriority,
} from "@/types/orbit";
import { todayKey } from "@/utils/storage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

const VIEW_TABS: Array<{ id: MissionFilterView; label: string }> = [
  { id: "all", label: "All Missions" },
  { id: "today", label: "Today's Missions" },
  { id: "upcoming", label: "Upcoming" },
  { id: "completed", label: "Completed" },
];

export function MissionsPage() {
  const { data, toggleMission, deleteMission, openModal, setSelectedProjectId, setRoute } =
    useOrbit();

  const [view, setView] = useState<MissionFilterView>("all");
  const [priorityFilter, setPriorityFilter] = useState<MissionPriority | "all">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "done">("all");
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState<Mission | null>(null);

  const today = todayKey();

  const viewCounts = useMemo(
    () => ({
      all: data.missions.length,
      today: data.missions.filter((m) => m.dueDate === today).length,
      upcoming: data.missions.filter((m) => m.dueDate > today && !m.completed).length,
      completed: data.missions.filter((m) => m.completed).length,
    }),
    [data.missions, today],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.missions
      .filter((m) => {
        if (view === "today" && m.dueDate !== today) return false;
        if (view === "upcoming" && (m.dueDate <= today || m.completed)) return false;
        if (view === "completed" && !m.completed) return false;
        if (priorityFilter !== "all" && m.priority !== priorityFilter) return false;
        if (statusFilter === "pending" && m.completed) return false;
        if (statusFilter === "done" && !m.completed) return false;
        if (q) {
          const project = data.projects.find((p) => p.id === m.projectId);
          const match =
            m.title.toLowerCase().includes(q) ||
            m.description.toLowerCase().includes(q) ||
            (project?.name.toLowerCase().includes(q) ?? false);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        const pDiff = PRIORITY_META[b.priority].rank - PRIORITY_META[a.priority].rank;
        if (pDiff !== 0) return pDiff;
        return a.dueDate.localeCompare(b.dueDate);
      });
  }, [data.missions, data.projects, view, priorityFilter, statusFilter, search, today]);

  return (
    <div className="space-y-5">
      {/* View Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-border bg-[#0d1220]/75 p-1.5 backdrop-blur-md">
          {VIEW_TABS.map((tab) => {
            const active = view === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setView(tab.id)}
                className={`relative flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="orbit-mission-tab"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-xl border border-primary/35 bg-primary/15"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                <span className="relative z-10 rounded-full bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
                  {viewCounts[tab.id]}
                </span>
              </button>
            );
          })}
        </div>

        <Button
          type="button"
          size="sm"
          onClick={() => openModal({ type: "mission" })}
          className="gap-1.5 rounded-xl bg-primary text-xs font-semibold text-primary-foreground shadow-[0_0_20px_-6px_var(--primary)] hover:bg-primary/90"
        >
          <Plus className="size-3.5" /> New Mission
        </Button>
      </div>

      {/* Filters Bar */}
      <div className="orbit-card flex flex-col gap-3 rounded-2xl p-3.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search missions or projects..."
            className="bg-black/25 pl-9"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as MissionPriority | "all")}
            className="h-10 rounded-md border border-input bg-[#0b101d] px-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="all">All priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | "pending" | "done")}
            className="h-10 rounded-md border border-input bg-[#0b101d] px-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="done">Completed</option>
          </select>
        </div>
      </div>

      {/* Mission Cards */}
      {filtered.length === 0 ? (
        <div className="orbit-card flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
          <span className="grid size-12 place-items-center rounded-2xl border border-border bg-white/[0.03] text-muted-foreground">
            <Target className="size-6" />
          </span>
          <h3 className="mt-4 font-display text-base font-semibold text-foreground">
            No missions in this sector
          </h3>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            Adjust your filters or launch a new objective to keep momentum climbing.
          </p>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="mt-4 gap-1.5"
            onClick={() => openModal({ type: "mission" })}
          >
            <Plus className="size-3.5" /> Create Mission
          </Button>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filtered.map((mission) => {
              const pri = PRIORITY_META[mission.priority];
              const project = data.projects.find((p) => p.id === mission.projectId);
              const isOverdue = !mission.completed && mission.dueDate < today;

              return (
                <motion.article
                  key={mission.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className={`orbit-card orbit-card-hover group relative flex flex-col rounded-2xl p-4 ${
                    mission.completed ? "opacity-75" : ""
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleMission(mission.id)}
                      aria-label={mission.completed ? "Mark mission incomplete" : "Mark mission complete"}
                      className="mt-0.5 shrink-0 text-muted-foreground transition-transform hover:scale-110 hover:text-primary"
                    >
                      {mission.completed ? (
                        <CheckCircle2 className="size-5 text-emerald-400" />
                      ) : (
                        <Circle className="size-5" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3
                          className={`text-sm font-semibold leading-snug ${
                            mission.completed ? "text-muted-foreground line-through" : "text-foreground"
                          }`}
                        >
                          {mission.title}
                        </h3>
                        <div className="flex shrink-0 items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={() => openModal({ type: "mission", mission })}
                            aria-label="Edit mission"
                            className="grid size-7 place-items-center rounded-lg text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
                          >
                            <Pencil className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleting(mission)}
                            aria-label="Delete mission"
                            className="grid size-7 place-items-center rounded-lg text-muted-foreground hover:bg-rose-500/15 hover:text-rose-400"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>

                      {mission.description && (
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {mission.description}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                        <span
                          className="rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                          style={{
                            color: pri.color,
                            backgroundColor: pri.bg,
                            borderColor: pri.border,
                          }}
                        >
                          {pri.label}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] ${
                            isOverdue
                              ? "border-rose-500/35 bg-rose-500/12 text-rose-400"
                              : "border-border bg-white/[0.03] text-muted-foreground"
                          }`}
                        >
                          <Calendar className="size-3" />
                          {mission.dueDate === today ? "Today" : mission.dueDate}
                        </span>
                        {project && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedProjectId(project.id);
                              setRoute("universe");
                            }}
                            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-white/[0.03] px-2 py-0.5 text-[10px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                          >
                            <span
                              className="size-1.5 rounded-full"
                              style={{ backgroundColor: project.color }}
                            />
                            {project.name}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete mission?"
        description={`"${deleting?.title ?? ""}" will be permanently removed from your mission log.`}
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleting) deleteMission(deleting.id);
        }}
      />
    </div>
  );
}
