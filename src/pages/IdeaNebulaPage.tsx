import { AnimatePresence, motion } from "framer-motion";
import {
  Grid3X3,
  List,
  Pencil,
  Plus,
  Rocket,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useOrbit } from "@/context/OrbitContext";
import { IDEA_CATEGORY_META, type Idea, type IdeaCategory } from "@/types/orbit";
import { formatRelativeTime } from "@/utils/metrics";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

type IdeaViewMode = "nebula" | "grid" | "list";

export function IdeaNebulaPage() {
  const { data, openModal, deleteIdea, convertIdeaToProject, setSelectedProjectId, setRoute } =
    useOrbit();

  const [viewMode, setViewMode] = useState<IdeaViewMode>("nebula");
  const [categoryFilter, setCategoryFilter] = useState<IdeaCategory | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Idea | null>(null);

  const ideas = useMemo(
    () =>
      categoryFilter === "all"
        ? data.ideas
        : data.ideas.filter((i) => i.category === categoryFilter),
    [data.ideas, categoryFilter],
  );

  const selectedIdea = useMemo(
    () => data.ideas.find((i) => i.id === selectedId) ?? null,
    [data.ideas, selectedId],
  );

  // Build unique connecting lines between linked ideas in nebula view
  const links = useMemo(() => {
    const visibleIds = new Set(ideas.map((i) => i.id));
    const seen = new Set<string>();
    const result: Array<{ id: string; a: Idea; b: Idea }> = [];

    for (const idea of ideas) {
      for (const targetId of idea.linkedIdeaIds) {
        if (!visibleIds.has(targetId)) continue;
        const pairKey = [idea.id, targetId].sort().join("--");
        if (seen.has(pairKey)) continue;
        const target = ideas.find((i) => i.id === targetId);
        if (!target) continue;
        seen.add(pairKey);
        result.push({ id: pairKey, a: idea, b: target });
      }
    }
    return result;
  }, [ideas]);

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryFilter("all")}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              categoryFilter === "all"
                ? "border-primary/40 bg-primary/15 text-foreground"
                : "border-border bg-white/[0.03] text-muted-foreground hover:text-foreground"
            }`}
          >
            All ({data.ideas.length})
          </button>
          {(Object.keys(IDEA_CATEGORY_META) as IdeaCategory[]).map((cat) => {
            const meta = IDEA_CATEGORY_META[cat];
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active ? "text-foreground" : "border-border bg-white/[0.03] text-muted-foreground hover:text-foreground"
                }`}
                style={
                  active ? { borderColor: meta.border, backgroundColor: meta.bg } : undefined
                }
              >
                <span className="size-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
                {meta.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-xl border border-border bg-[#0d1220]/75 p-1">
            {(
              [
                { id: "nebula", icon: Sparkles, label: "Nebula map" },
                { id: "grid", icon: Grid3X3, label: "Grid view" },
                { id: "list", icon: List, label: "List view" },
              ] as const
            ).map((btn) => {
              const Icon = btn.icon;
              const active = viewMode === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setViewMode(btn.id)}
                  title={btn.label}
                  aria-label={btn.label}
                  className={`grid size-8 place-items-center rounded-lg transition-colors ${
                    active ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="size-4" />
                </button>
              );
            })}
          </div>
          <Button
            type="button"
            size="sm"
            onClick={() => openModal({ type: "idea" })}
            className="gap-1.5 rounded-xl bg-primary text-xs font-semibold text-primary-foreground shadow-[0_0_20px_-6px_var(--primary)] hover:bg-primary/90"
          >
            <Plus className="size-3.5" /> Capture Idea
          </Button>
        </div>
      </div>

      {/* Empty State */}
      {ideas.length === 0 ? (
        <div className="orbit-card flex flex-col items-center justify-center rounded-2xl px-6 py-20 text-center">
          <span className="grid size-12 place-items-center rounded-2xl border border-primary/30 bg-primary/12 text-primary">
            <Sparkles className="size-6" />
          </span>
          <h3 className="mt-4 font-display text-base font-semibold text-foreground">
            Your Idea Nebula is quiet
          </h3>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            Capture fleeting concepts here and watch them link into luminous constellations.
          </p>
          <Button
            type="button"
            size="sm"
            className="mt-4 gap-1.5 bg-primary text-primary-foreground"
            onClick={() => openModal({ type: "idea" })}
          >
            <Plus className="size-3.5" /> Capture First Idea
          </Button>
        </div>
      ) : viewMode === "nebula" ? (
        <div
          className={`grid gap-5 ${selectedIdea ? "xl:grid-cols-[1fr_340px]" : "grid-cols-1"}`}
        >
          {/* Floating Glowing Constellation Canvas */}
          <div
            className="relative h-[500px] w-full overflow-hidden rounded-2xl border border-border bg-[#060812]/90 sm:h-[580px]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 26% 32%, rgba(168,85,247,0.16), transparent 46%), radial-gradient(circle at 74% 62%, rgba(34,211,238,0.14), transparent 48%)",
            }}
          >
            {/* Subtle connecting lines */}
            <svg className="pointer-events-none absolute inset-0 h-full w-full">
              {links.map(({ id, a, b }) => (
                <line
                  key={id}
                  x1={`${a.x}%`}
                  y1={`${a.y}%`}
                  x2={`${b.x}%`}
                  y2={`${b.y}%`}
                  stroke="rgba(168, 85, 247, 0.34)"
                  strokeWidth={selectedId === a.id || selectedId === b.id ? 2 : 1}
                  strokeDasharray="4 6"
                />
              ))}
            </svg>

            {/* Floating Idea Nodes */}
            {ideas.map((idea, idx) => {
              const meta = IDEA_CATEGORY_META[idea.category];
              const active = selectedId === idea.id;
              return (
                <div
                  key={idea.id}
                  style={{ left: `${idea.x}%`, top: `${idea.y}%` }}
                  className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
                >
                  <motion.button
                    type="button"
                    onClick={() => setSelectedId(active ? null : idea.id)}
                    initial={{ opacity: 0, scale: 0.78 }}
                    animate={{
                      opacity: 1,
                      scale: active ? 1.06 : 1,
                      y: data.settings.animationsEnabled ? [0, idx % 2 === 0 ? -7 : 7, 0] : 0,
                    }}
                    transition={{
                      opacity: { duration: 0.25 },
                      scale: { duration: 0.18 },
                      y: {
                        duration: 5 + (idx % 3) * 1.4,
                        repeat: Infinity,
                        ease: "easeInOut",
                      },
                    }}
                    style={{
                      borderColor: active ? "#ffffff" : meta.border,
                      boxShadow: `0 0 ${active ? 36 : 22}px -6px ${meta.color}`,
                    }}
                    className="orbit-glass group flex w-44 flex-col items-start rounded-2xl border p-3 text-left transition-colors hover:bg-[#111931]/90 sm:w-48"
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: meta.color, boxShadow: `0 0 10px ${meta.color}` }}
                      />
                      <span
                        className="text-[10px] font-medium tracking-wider uppercase"
                        style={{ color: meta.color }}
                      >
                        {meta.label}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 font-display text-xs font-semibold text-foreground">
                      {idea.title}
                    </p>
                    {idea.tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {idea.tags.slice(0, 2).map((tag) => (
                          <span
                            key={tag}
                            className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[9.5px] text-muted-foreground"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </motion.button>
                </div>
              );
            })}
          </div>

          {/* Node Inspector */}
          <AnimatePresence>
            {selectedIdea && (
              <motion.aside
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="orbit-card flex flex-col rounded-2xl p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase"
                    style={{
                      color: IDEA_CATEGORY_META[selectedIdea.category].color,
                      borderColor: IDEA_CATEGORY_META[selectedIdea.category].border,
                      backgroundColor: IDEA_CATEGORY_META[selectedIdea.category].bg,
                    }}
                  >
                    {IDEA_CATEGORY_META[selectedIdea.category].label}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    aria-label="Close idea inspector"
                    className="grid size-7 place-items-center rounded-lg border border-border text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>

                <h2 className="mt-3 font-display text-lg font-semibold text-foreground">
                  {selectedIdea.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {selectedIdea.description || "No description saved yet."}
                </p>

                {selectedIdea.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {selectedIdea.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-border bg-white/[0.04] px-2 py-0.5 text-[11px] text-muted-foreground"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}

                <p className="mt-4 text-[11px] text-muted-foreground">
                  Captured {formatRelativeTime(selectedIdea.createdAt)}
                </p>

                <div className="mt-5 space-y-2 border-t border-border pt-4">
                  {selectedIdea.convertedProjectId ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="w-full gap-1.5"
                      onClick={() => {
                        setSelectedProjectId(selectedIdea.convertedProjectId);
                        setRoute("universe");
                      }}
                    >
                      <Rocket className="size-3.5 text-accent" /> Open Linked Project
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      className="w-full gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
                      onClick={async () => {
                        const prj = await convertIdeaToProject(selectedIdea.id);
                        if (prj) {
                          setSelectedProjectId(prj.id);
                        }
                      }}
                    >
                      <Rocket className="size-3.5" /> Convert to Project
                    </Button>
                  )}

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="flex-1 gap-1.5"
                      onClick={() => openModal({ type: "idea", idea: selectedIdea })}
                    >
                      <Pencil className="size-3.5" /> Edit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="border-rose-500/30 text-rose-400 hover:bg-rose-500/10"
                      onClick={() => setDeleting(selectedIdea)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ideas.map((idea) => {
            const meta = IDEA_CATEGORY_META[idea.category];
            return (
              <article
                key={idea.id}
                className="orbit-card orbit-card-hover flex flex-col rounded-2xl p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase"
                    style={{
                      color: meta.color,
                      borderColor: meta.border,
                      backgroundColor: meta.bg,
                    }}
                  >
                    {meta.label}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openModal({ type: "idea", idea })}
                      aria-label="Edit idea"
                      className="grid size-7 place-items-center rounded-lg text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(idea)}
                      aria-label="Delete idea"
                      className="grid size-7 place-items-center rounded-lg text-muted-foreground hover:bg-rose-500/15 hover:text-rose-400"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
                <h3 className="mt-3 font-display text-base font-semibold text-foreground">
                  {idea.title}
                </h3>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted-foreground">
                  {idea.description || "No details added."}
                </p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {idea.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded bg-white/[0.05] px-1.5 py-0.5 text-[10px] text-muted-foreground"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (idea.convertedProjectId) {
                      setSelectedProjectId(idea.convertedProjectId);
                      setRoute("universe");
                    } else {
                      void convertIdeaToProject(idea.id);
                    }
                  }}
                  className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
                >
                  <Rocket className="size-3.5" />
                  {idea.convertedProjectId ? "View Project" : "Convert to Project"}
                </button>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="orbit-card divide-y divide-border overflow-hidden rounded-2xl">
          {ideas.map((idea) => {
            const meta = IDEA_CATEGORY_META[idea.category];
            return (
              <div
                key={idea.id}
                className="flex flex-col gap-3 p-4 transition-colors hover:bg-white/[0.02] sm:flex-row sm:items-center"
              >
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: meta.color, boxShadow: `0 0 10px ${meta.color}` }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">{idea.title}</p>
                  <p className="truncate text-xs text-muted-foreground">{idea.description}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-[11px] text-muted-foreground">
                    {formatRelativeTime(idea.createdAt)}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-8 text-xs"
                    onClick={() => {
                      if (idea.convertedProjectId) {
                        setSelectedProjectId(idea.convertedProjectId);
                        setRoute("universe");
                      } else {
                        void convertIdeaToProject(idea.id);
                      }
                    }}
                  >
                    <Rocket className="mr-1 size-3" />
                    {idea.convertedProjectId ? "Project" : "Launch"}
                  </Button>
                  <button
                    type="button"
                    onClick={() => openModal({ type: "idea", idea })}
                    aria-label="Edit idea"
                    className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
                  >
                    <Pencil className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(idea)}
                    aria-label="Delete idea"
                    className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-rose-500/15 hover:text-rose-400"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete idea?"
        description={`"${deleting?.title ?? ""}" will be removed from your Idea Nebula.`}
        confirmLabel="Delete idea"
        onConfirm={() => {
          if (deleting) {
            deleteIdea(deleting.id);
            if (selectedId === deleting.id) setSelectedId(null);
          }
        }}
      />
    </div>
  );
}
