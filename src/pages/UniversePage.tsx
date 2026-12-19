import { Plus } from "lucide-react";
import { useMemo } from "react";
import { useOrbit } from "@/context/OrbitContext";
import { ACCENT_COLORS } from "@/types/orbit";
import { UniverseCanvas } from "@/components/universe/UniverseCanvas";
import { ProjectDetailPanel } from "@/components/universe/ProjectDetailPanel";
import { Button } from "@/components/ui/button";

export function UniversePage() {
  const { data, selectedProjectId, setSelectedProjectId, openModal } = useOrbit();
  const accent = ACCENT_COLORS[data.settings.accent];

  const selectedProject = useMemo(
    () => data.projects.find((p) => p.id === selectedProjectId) ?? null,
    [data.projects, selectedProjectId],
  );

  const missionCounts = useMemo(() => {
    const map = new Map<string, { total: number; done: number }>();
    for (const m of data.missions) {
      if (!m.projectId) continue;
      const cur = map.get(m.projectId) ?? { total: 0, done: 0 };
      cur.total += 1;
      if (m.completed) cur.done += 1;
      map.set(m.projectId, cur);
    }
    return map;
  }, [data.missions]);

  return (
    <div className="space-y-5">
      {/* Toolbar with project quick-pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {data.projects.map((p) => {
            const active = selectedProjectId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedProjectId(active ? null : p.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? "border-white/40 bg-white/[0.09] text-foreground shadow-lg"
                    : "border-border bg-[#0d1220]/70 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: p.color, boxShadow: `0 0 8px ${p.color}` }}
                />
                <span>{p.name}</span>
                <span className="font-mono text-[10px] opacity-75 tabular-nums">{p.progress}%</span>
              </button>
            );
          })}
        </div>
        <Button
          type="button"
          size="sm"
          onClick={() => openModal({ type: "project" })}
          className="gap-1.5 rounded-xl bg-primary text-xs font-semibold text-primary-foreground shadow-[0_0_20px_-6px_var(--primary)] hover:bg-primary/90"
        >
          <Plus className="size-3.5" /> Launch Project
        </Button>
      </div>

      {/* Canvas + Detail Panel */}
      <div
        className={`grid gap-5 transition-all ${
          selectedProject ? "xl:grid-cols-[1fr_360px]" : "grid-cols-1"
        }`}
      >
        <UniverseCanvas
          projects={data.projects}
          selectedProjectId={selectedProjectId}
          onSelectProject={(id) => setSelectedProjectId(id)}
          onCreateProject={() => openModal({ type: "project" })}
          animationsEnabled={data.settings.animationsEnabled}
          accentColor={accent.primary}
          secondaryColor={accent.secondary}
          missionCounts={missionCounts}
        />

        {selectedProject && (
          <ProjectDetailPanel
            project={selectedProject}
            onClose={() => setSelectedProjectId(null)}
            onEdit={(project) => openModal({ type: "project", project })}
          />
        )}
      </div>
    </div>
  );
}
