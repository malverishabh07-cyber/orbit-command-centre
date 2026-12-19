import { ArrowUpRight, Plus } from "lucide-react";
import { useMemo } from "react";
import { useOrbit } from "@/context/OrbitContext";
import { ACCENT_COLORS } from "@/types/orbit";
import {
  FocusStatsCard,
  ProductivityStats,
  RecentActivityCard,
  TodaysMissionsCard,
} from "@/components/dashboard/OverviewWidgets";
import { UniverseCanvas } from "@/components/universe/UniverseCanvas";

export function OverviewPage() {
  const { data, setRoute, setSelectedProjectId, openModal } = useOrbit();
  const accent = ACCENT_COLORS[data.settings.accent];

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
    <div className="space-y-6">
      <ProductivityStats />

      {/* Main Command Grid: Universe Preview + Today's Missions */}
      <div className="grid gap-6 xl:grid-cols-[1.45fr_1fr]">
        <section className="orbit-card flex flex-col rounded-2xl p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-foreground">
                Your Universe Preview
              </h2>
              <p className="text-xs text-muted-foreground">
                Click any orbiting planet to inspect progress and linked missions
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openModal({ type: "project" })}
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40"
              >
                <Plus className="size-3.5 text-primary" /> New Planet
              </button>
              <button
                type="button"
                onClick={() => setRoute("universe")}
                className="inline-flex items-center gap-1 rounded-lg bg-primary/14 px-2.5 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/22"
              >
                Expand <ArrowUpRight className="size-3.5" />
              </button>
            </div>
          </div>
          <UniverseCanvas
            projects={data.projects}
            selectedProjectId={null}
            compact
            animationsEnabled={data.settings.animationsEnabled}
            accentColor={accent.primary}
            secondaryColor={accent.secondary}
            missionCounts={missionCounts}
            onCreateProject={() => openModal({ type: "project" })}
            onSelectProject={(id) => {
              setSelectedProjectId(id);
              setRoute("universe");
            }}
          />
        </section>

        <TodaysMissionsCard />
      </div>

      {/* Bottom Row: Focus Stats + Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <FocusStatsCard />
        <RecentActivityCard />
      </div>
    </div>
  );
}
