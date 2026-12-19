import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  CheckCircle2,
  Circle,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { useOrbit } from "@/context/OrbitContext";
import { PRIORITY_META, type Project } from "@/types/orbit";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

interface ProjectDetailPanelProps {
  project: Project | null;
  onClose: () => void;
  onEdit: (project: Project) => void;
}

export function ProjectDetailPanel({ project, onClose, onEdit }: ProjectDetailPanelProps) {
  const { data, updateProject, deleteProject, toggleMission, openModal } = useOrbit();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const associatedMissions = project
    ? data.missions.filter((m) => m.projectId === project.id)
    : [];

  return (
    <>
      <AnimatePresence>
        {project && (
          <motion.aside
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="orbit-card flex flex-col rounded-2xl p-5"
            aria-label={`Project details for ${project.name}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className="size-9 shrink-0 rounded-full border border-white/25"
                  style={{
                    background: `radial-gradient(circle at 32% 30%, #ffffff, ${project.color} 35%, #090c17 100%)`,
                    boxShadow: `0 0 22px -2px ${project.color}`,
                  }}
                />
                <div className="min-w-0">
                  <h2 className="truncate font-display text-lg font-semibold text-foreground">
                    {project.name}
                  </h2>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="text-muted-foreground">{project.category}</span>
                    <span className="text-border">•</span>
                    <span
                      className="rounded-full px-2 py-0.5 font-medium capitalize"
                      style={{
                        backgroundColor:
                          project.status === "completed"
                            ? "rgba(52,211,153,0.14)"
                            : project.status === "paused"
                              ? "rgba(245,158,11,0.14)"
                              : "rgba(168,85,247,0.14)",
                        color:
                          project.status === "completed"
                            ? "#34d399"
                            : project.status === "paused"
                              ? "#fbbf24"
                              : "#c4b5fd",
                      }}
                    >
                      {project.status}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="grid size-8 place-items-center rounded-lg border border-border text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {project.description || "No description recorded for this project yet."}
            </p>

            {/* Progress control */}
            <div className="mt-5 rounded-xl border border-border bg-white/[0.025] p-3.5">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-medium text-foreground">Orbital Progress</span>
                <span
                  className="font-display text-sm font-semibold tabular-nums"
                  style={{ color: project.color }}
                >
                  {project.progress}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={project.progress}
                aria-label="Adjust project progress"
                onChange={(e) =>
                  updateProject(project.id, { progress: Number(e.target.value) })
                }
                className="w-full cursor-pointer accent-purple-500"
              />
              <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Calendar className="size-3" />
                  Launched{" "}
                  {new Date(project.createdAt).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>

            {/* Associated missions */}
            <div className="mt-5">
              <div className="mb-2.5 flex items-center justify-between">
                <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Associated Missions ({associatedMissions.length})
                </h3>
                <button
                  type="button"
                  onClick={() => openModal({ type: "mission", projectId: project.id })}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-accent hover:bg-white/[0.05]"
                >
                  <Plus className="size-3" /> Add
                </button>
              </div>
              {associatedMissions.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border px-3 py-5 text-center text-xs text-muted-foreground">
                  No missions linked to this planet yet.
                </p>
              ) : (
                <ul className="max-h-56 space-y-2 overflow-y-auto pr-1">
                  {associatedMissions.map((m) => {
                    const pri = PRIORITY_META[m.priority];
                    return (
                      <li
                        key={m.id}
                        className="flex items-start gap-2.5 rounded-xl border border-border bg-white/[0.02] px-3 py-2.5"
                      >
                        <button
                          type="button"
                          onClick={() => toggleMission(m.id)}
                          aria-label={m.completed ? "Mark incomplete" : "Mark complete"}
                          className="mt-0.5 shrink-0 text-muted-foreground hover:text-primary"
                        >
                          {m.completed ? (
                            <CheckCircle2 className="size-4 text-emerald-400" />
                          ) : (
                            <Circle className="size-4" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-xs font-medium ${
                              m.completed ? "text-muted-foreground line-through" : "text-foreground"
                            }`}
                          >
                            {m.title}
                          </p>
                          <div className="mt-1 flex items-center gap-2 text-[10px]">
                            <span style={{ color: pri.color }}>{pri.label}</span>
                            <span className="text-muted-foreground">{m.dueDate}</span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Actions */}
            <div className="mt-5 flex items-center gap-2 border-t border-border pt-4">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="flex-1 gap-1.5"
                onClick={() => onEdit(project)}
              >
                <Pencil className="size-3.5" /> Edit
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5 border-rose-500/30 text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
                onClick={() => setConfirmOpen(true)}
              >
                <Trash2 className="size-3.5" /> Delete
              </Button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Remove project from orbit?"
        description={`"${project?.name ?? ""}" will be deleted. Any linked missions will remain in Missions as unassigned.`}
        confirmLabel="Delete project"
        onConfirm={() => {
          if (project) deleteProject(project.id);
        }}
      />
    </>
  );
}
