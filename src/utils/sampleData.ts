import { DEFAULT_SETTINGS, type FocusSession, type OrbitData } from "@/types/orbit";

function dateKey(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function isoAt(offsetDays: number, hour: number, minute = 15): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function createSampleOrbitData(): OrbitData {
  const focusSessions: FocusSession[] = [
    { id: "foc_s1", mode: "focus", durationMinutes: 25, completedAt: isoAt(0, 9, 25), projectId: "prj_hyperion", label: "Deep architecture pass" },
    { id: "foc_s2", mode: "focus", durationMinutes: 50, completedAt: isoAt(0, 11, 10), projectId: "prj_helios", label: "Shader & particle tuning" },
    { id: "foc_s3", mode: "focus", durationMinutes: 25, completedAt: isoAt(-1, 10, 0), projectId: "prj_hyperion", label: "API latency audit" },
    { id: "foc_s4", mode: "focus", durationMinutes: 25, completedAt: isoAt(-1, 14, 40), projectId: "prj_atlas", label: "Synthesis notes review" },
    { id: "foc_s5", mode: "focus", durationMinutes: 40, completedAt: isoAt(-2, 9, 30), projectId: "prj_nova", label: "Motion curves polish" },
    { id: "foc_s6", mode: "focus", durationMinutes: 25, completedAt: isoAt(-2, 15, 20), projectId: "prj_kepler", label: "Telemetry schema" },
    { id: "foc_s7", mode: "focus", durationMinutes: 30, completedAt: isoAt(-3, 11, 0), projectId: "prj_helios", label: "Orbital camera rig" },
    { id: "foc_s8", mode: "focus", durationMinutes: 25, completedAt: isoAt(-4, 10, 15), projectId: "prj_hyperion", label: "Vector index benchmark" },
    { id: "foc_s9", mode: "focus", durationMinutes: 25, completedAt: isoAt(-4, 16, 5), projectId: "prj_solstice", label: "Onboarding narrative" },
    { id: "foc_s10", mode: "focus", durationMinutes: 45, completedAt: isoAt(-5, 9, 45), projectId: "prj_atlas", label: "Literature mapping" },
    { id: "foc_s11", mode: "focus", durationMinutes: 25, completedAt: isoAt(-6, 13, 20), projectId: "prj_nova", label: "Design token audit" },
    { id: "foc_s12", mode: "focus", durationMinutes: 25, completedAt: isoAt(-8, 10, 0), projectId: "prj_kepler", label: "Dashboard wireframes" },
    { id: "foc_s13", mode: "focus", durationMinutes: 35, completedAt: isoAt(-9, 15, 10), projectId: "prj_hyperion", label: "Prompt eval harness" },
    { id: "foc_s14", mode: "focus", durationMinutes: 25, completedAt: isoAt(-11, 11, 30), projectId: "prj_helios", label: "Concept sketches" },
    { id: "foc_s15", mode: "focus", durationMinutes: 50, completedAt: isoAt(-12, 9, 0), projectId: "prj_atlas", label: "Research sprint" },
    { id: "foc_s16", mode: "focus", durationMinutes: 25, completedAt: isoAt(-15, 14, 0), projectId: "prj_nova", label: "Component inventory" },
    { id: "foc_s17", mode: "focus", durationMinutes: 30, completedAt: isoAt(-18, 10, 20), projectId: "prj_kepler", label: "Metric definitions" },
    { id: "foc_s18", mode: "focus", durationMinutes: 25, completedAt: isoAt(-21, 16, 15), projectId: "prj_solstice", label: "Launch checklist" },
    { id: "foc_s19", mode: "focus", durationMinutes: 40, completedAt: isoAt(-24, 9, 40), projectId: "prj_hyperion", label: "Core prototype" },
    { id: "foc_s20", mode: "focus", durationMinutes: 25, completedAt: isoAt(-28, 11, 0), projectId: "prj_atlas", label: "Knowledge graph model" },
    { id: "foc_s21", mode: "focus", durationMinutes: 30, completedAt: isoAt(-32, 13, 45), projectId: "prj_helios", label: "WebGL spike" },
    { id: "foc_s22", mode: "focus", durationMinutes: 25, completedAt: isoAt(-37, 10, 30), projectId: "prj_nova", label: "Typography pairings" },
    { id: "foc_s23", mode: "focus", durationMinutes: 45, completedAt: isoAt(-43, 15, 0), projectId: "prj_hyperion", label: "System diagramming" },
    { id: "foc_s24", mode: "focus", durationMinutes: 25, completedAt: isoAt(-51, 9, 20), projectId: "prj_kepler", label: "Data pipeline draft" },
  ];

  return {
    version: 1,
    hasSampleData: true,
    projects: [
      { id: "prj_hyperion", name: "Hyperion Engine", description: "Next-gen local-first semantic search and personal knowledge indexing runtime.", category: "Engineering", progress: 72, color: "#a855f7", status: "active", orbitRadius: 1, orbitSpeed: 1.15, planetSize: 24, hasRing: true, createdAt: isoAt(-26, 9, 0), updatedAt: isoAt(0, 9, 25) },
      { id: "prj_helios", name: "Helios UI Kit", description: "A curated library of spatial glass surfaces, kinetic transitions, and WebGL backdrops.", category: "Design", progress: 58, color: "#22d3ee", status: "active", orbitRadius: 2, orbitSpeed: 0.9, planetSize: 20, createdAt: isoAt(-21, 14, 0), updatedAt: isoAt(0, 11, 10) },
      { id: "prj_atlas", name: "Atlas Research", description: "Long-form synthesis notes on cognitive ergonomics, deep work rhythms, and tooling.", category: "Research", progress: 84, color: "#60a5fa", status: "active", orbitRadius: 3, orbitSpeed: 0.72, planetSize: 22, createdAt: isoAt(-31, 11, 30), updatedAt: isoAt(-1, 14, 40) },
      { id: "prj_nova", name: "Nova Brand System", description: "Identity, motion principles, dark cosmic typography, and launch microsite.", category: "Product", progress: 41, color: "#f472b6", status: "active", orbitRadius: 4, orbitSpeed: 0.58, planetSize: 18, hasRing: true, createdAt: isoAt(-16, 16, 0), updatedAt: isoAt(-2, 9, 30) },
      { id: "prj_kepler", name: "Kepler Telemetry", description: "Personal analytics pipelines tracking reading velocity, focus depth, and shipping cadence.", category: "Analytics", progress: 64, color: "#34d399", status: "paused", orbitRadius: 5, orbitSpeed: 0.45, planetSize: 17, createdAt: isoAt(-19, 10, 0), updatedAt: isoAt(-2, 15, 20) },
      { id: "prj_solstice", name: "Solstice Launch", description: "Go-to-market narrative, demo reel storyboard, and beta cohort onboarding flow.", category: "Growth", progress: 100, color: "#f59e0b", status: "completed", orbitRadius: 6, orbitSpeed: 0.36, planetSize: 19, createdAt: isoAt(-38, 12, 0), updatedAt: isoAt(-4, 16, 5) },
    ],
    missions: [
      { id: "msn_1", title: "Benchmark incremental HNSW index rebuilds", description: "Measure cold-start memory usage against 50k embedded markdown chunks.", priority: "critical", dueDate: dateKey(0), completed: false, completedAt: null, projectId: "prj_hyperion", createdAt: isoAt(-2, 9, 0) },
      { id: "msn_2", title: "Refine orbital ring hover damping curve", description: "Dial spring stiffness so planet labels track smoothly without jitter.", priority: "high", dueDate: dateKey(0), completed: false, completedAt: null, projectId: "prj_helios", createdAt: isoAt(-1, 13, 0) },
      { id: "msn_3", title: "Publish weekly deep-work synthesis memo", description: "Summarize key takeaways from the last 10 focus sessions into Atlas notes.", priority: "medium", dueDate: dateKey(0), completed: true, completedAt: isoAt(0, 8, 45), projectId: "prj_atlas", createdAt: isoAt(-3, 15, 0) },
      { id: "msn_4", title: "Review Space Grotesk heading scale on mobile", description: "Verify optical legibility across 375px and 768px breakpoints.", priority: "low", dueDate: dateKey(0), completed: true, completedAt: isoAt(0, 10, 30), projectId: "prj_nova", createdAt: isoAt(-2, 11, 20) },
      { id: "msn_5", title: "Ship keyboard shortcut cheatsheet modal", description: "Document Cmd+K quick jumps and Focus Mode playback controls.", priority: "high", dueDate: dateKey(1), completed: false, completedAt: null, projectId: "prj_helios", createdAt: isoAt(-1, 17, 10) },
      { id: "msn_6", title: "Design empty-state illustrations for Idea Nebula", description: "Subtle single-stroke constellation graphics with zero visual clutter.", priority: "medium", dueDate: dateKey(2), completed: false, completedAt: null, projectId: "prj_nova", createdAt: isoAt(-4, 14, 0) },
      { id: "msn_7", title: "Implement CSV export for Kepler session logs", description: "Allow exporting raw timestamped focus intervals for archival.", priority: "medium", dueDate: dateKey(4), completed: false, completedAt: null, projectId: "prj_kepler", createdAt: isoAt(-5, 10, 0) },
      { id: "msn_8", title: "Audit color contrast on muted telemetry labels", description: "Ensure WCAG AA readability across dark navy translucent cards.", priority: "high", dueDate: dateKey(-1), completed: true, completedAt: isoAt(-1, 16, 0), projectId: "prj_nova", createdAt: isoAt(-6, 9, 30) },
      { id: "msn_9", title: "Finalize Solstice beta invite cohort", description: "Send personalized onboarding links to the first 40 testers.", priority: "critical", dueDate: dateKey(-3), completed: true, completedAt: isoAt(-3, 18, 20), projectId: "prj_solstice", createdAt: isoAt(-9, 10, 15) },
      { id: "msn_10", title: "Outline Hyperion sync conflict resolver", description: "Write RFC comparing CRDT last-write-wins vs semantic merge.", priority: "high", dueDate: dateKey(3), completed: false, completedAt: null, projectId: "prj_hyperion", createdAt: isoAt(-2, 12, 40) },
      { id: "msn_11", title: "Log baseline reading-velocity metrics", description: "Tag completed papers in Atlas by topic cluster and retention score.", priority: "low", dueDate: dateKey(-2), completed: true, completedAt: isoAt(-2, 17, 5), projectId: "prj_atlas", createdAt: isoAt(-7, 11, 0) },
      { id: "msn_12", title: "Record 60-second product orbit walkthrough", description: "Capture smooth transitions from Overview into the Universe view.", priority: "medium", dueDate: dateKey(6), completed: false, completedAt: null, projectId: "prj_solstice", createdAt: isoAt(-1, 9, 10) },
    ],
    ideas: [
      { id: "ida_1", title: "Gravity-well priority sorting", description: "Pull high-urgency missions closer to the center star dynamically as their deadlines approach.", category: "product", tags: ["spatial-ui", "missions", "ux"], color: "#a855f7", x: 20, y: 26, linkedIdeaIds: ["ida_2", "ida_4"], createdAt: isoAt(-1, 12, 0), convertedProjectId: null },
      { id: "ida_2", title: "Ambient binaural focus synthesizer", description: "Generate lightweight Web Audio pink noise and soft harmonic drones during Pomodoro sessions.", category: "engineering", tags: ["audio", "focus", "webgl"], color: "#60a5fa", x: 52, y: 22, linkedIdeaIds: ["ida_1", "ida_5"], createdAt: isoAt(-3, 18, 20), convertedProjectId: null },
      { id: "ida_3", title: "Weekly Constellation Digest", description: "Auto-render a shareable visual snapshot of completed missions as a unique star constellation.", category: "growth", tags: ["shareable", "retention", "visual"], color: "#34d399", x: 80, y: 34, linkedIdeaIds: ["ida_5"], createdAt: isoAt(-4, 9, 45), convertedProjectId: null },
      { id: "ida_4", title: "Haptic micro-pulses on timer transitions", description: "Pair subtle visual shockwaves with gentle audio chimes when completing a deep-work orbit.", category: "design", tags: ["motion", "feedback", "focus"], color: "#f472b6", x: 50, y: 70, linkedIdeaIds: ["ida_1", "ida_6"], createdAt: isoAt(-6, 16, 10), convertedProjectId: null },
      { id: "ida_5", title: "Ultradian rhythm study", description: "Compare 90-minute focus blocks against 25-minute Pomodoro sprints across energy levels.", category: "research", tags: ["cognition", "deep-work"], color: "#22d3ee", x: 82, y: 70, linkedIdeaIds: ["ida_2", "ida_3"], createdAt: isoAt(-8, 11, 30), convertedProjectId: null },
      { id: "ida_6", title: "Evening shutdown ritual card", description: "A 2-minute guided closeout that archives wins, clears mental RAM, and queues tomorrow's top 3.", category: "personal", tags: ["habit", "clarity"], color: "#f59e0b", x: 16, y: 72, linkedIdeaIds: ["ida_4"], createdAt: isoAt(-10, 20, 0), convertedProjectId: null },
    ],
    focusSessions,
    notifications: [
      { id: "ntf_1", title: "Focus streak active", detail: "You have logged focus time for 7 consecutive days. Keep your momentum in orbit.", timestamp: isoAt(0, 11, 15), read: false, kind: "focus" },
      { id: "ntf_2", title: "Critical mission due today", detail: "Benchmark incremental HNSW index rebuilds is scheduled for today.", timestamp: isoAt(0, 8, 30), read: false, kind: "mission" },
      { id: "ntf_3", title: "Solstice Launch completed", detail: "Project reached 100% progress and entered archival orbit.", timestamp: isoAt(-4, 16, 10), read: true, kind: "project" },
    ],
    settings: { ...DEFAULT_SETTINGS },
  };
}
