import { motion, AnimatePresence } from "framer-motion";
import { Pause, Play, Plus, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Project } from "@/types/orbit";
import { OrbitSphere3D } from "@/components/ui/OrbitSphere3D";

interface UniverseCanvasProps {
  projects: Project[];
  selectedProjectId: string | null;
  onSelectProject: (id: string) => void;
  onCreateProject?: () => void;
  compact?: boolean;
  animationsEnabled?: boolean;
  accentColor?: string;
  secondaryColor?: string;
  missionCounts?: Map<string, { total: number; done: number }>;
}

/**
 * Interactive orbital project universe.
 * Combines a glowing Three.js particle-cloud core (adapted from 21st.dev Orbital Sphere)
 * with smooth SVG orbital mechanics, trails, progress rings, and clickable project planets.
 */
export function UniverseCanvas({
  projects,
  selectedProjectId,
  onSelectProject,
  onCreateProject,
  compact = false,
  animationsEnabled = true,
  accentColor = "#a855f7",
  secondaryColor = "#22d3ee",
  missionCounts,
}: UniverseCanvasProps) {
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [zoom, setZoom] = useState<number>(1);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [timeSec, setTimeSec] = useState<number>(0);

  const rafRef = useRef<number>(0);
  const lastRef = useRef<number>(0);

  useEffect(() => {
    if (paused || !animationsEnabled) {
      lastRef.current = 0;
      return undefined;
    }
    const tick = (now: number) => {
      if (lastRef.current === 0) lastRef.current = now;
      const dt = Math.min(0.05, (now - lastRef.current) / 1000);
      lastRef.current = now;
      setTimeSec((prev) => prev + dt * speed);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [paused, speed, animationsEnabled]);

  const width = 920;
  const height = compact ? 440 : 600;
  const cx = width / 2;
  const cy = height / 2;
  const maxRx = compact ? 370 : 395;
  const minRx = compact ? 92 : 108;
  const tilt = compact ? 0.48 : 0.56;

  // Deterministic starfield dust inside the canvas
  const bgStars = useMemo(
    () =>
      Array.from({ length: compact ? 44 : 80 }, (_, idx) => {
        const s1 = Math.sin(idx * 12.9898) * 43758.5453;
        const s2 = Math.sin(idx * 78.233) * 19341.1234;
        const s3 = Math.sin(idx * 39.425) * 28419.671;
        return {
          x: (s1 - Math.floor(s1)) * width,
          y: (s2 - Math.floor(s2)) * height,
          r: 0.6 + (s3 - Math.floor(s3)) * 1.4,
          opacity: 0.2 + (s3 - Math.floor(s3)) * 0.55,
        };
      }),
    [compact, height],
  );

  const planetPositions = useMemo(() => {
    const count = Math.max(1, projects.length);
    return projects.map((project, index) => {
      const ratio = count === 1 ? 0.35 : index / Math.max(1, count - 1);
      const rx = (minRx + ratio * (maxRx - minRx)) * zoom;
      const ry = rx * tilt;
      const initialAngle = (index * 2.39996 + 0.5) % (Math.PI * 2); // golden angle spread
      const angularVelocity = (0.19 - Math.min(0.11, index * 0.014)) * project.orbitSpeed;
      const angle = initialAngle + timeSec * angularVelocity;
      const x = cx + Math.cos(angle) * rx;
      const y = cy + Math.sin(angle) * ry;
      const depth = (Math.sin(angle) + 1) / 2; // 0 (back) .. 1 (front)
      const scale = 0.86 + depth * 0.24;
      const radius = (compact ? Math.max(13, project.planetSize * 0.82) : project.planetSize) * scale;
      return {
        project,
        rx,
        ry,
        x,
        y,
        angle,
        depth,
        radius,
      };
    });
  }, [projects, timeSec, zoom, compact, maxRx, minRx, tilt, cx, cy]);

  const sortedPlanets = useMemo(
    () => [...planetPositions].sort((a, b) => a.depth - b.depth),
    [planetPositions],
  );

  const hovered = hoveredId
    ? planetPositions.find((p) => p.project.id === hoveredId) ?? null
    : null;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-border bg-[#060913]/90 ${
        compact ? "h-[360px] sm:h-[400px]" : "h-[460px] sm:h-[580px] lg:h-[620px]"
      }`}
      style={{
        backgroundImage:
          "radial-gradient(ellipse 65% 55% at 50% 50%, rgba(168,85,247,0.14), rgba(34,211,238,0.04) 45%, transparent 72%)",
      }}
    >
      {/* Subtle Three.js Particle Cloud Halo behind Central Star */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className={`${compact ? "size-48 opacity-65" : "size-72 opacity-80"}`}>
          <OrbitSphere3D
            accentColor={accentColor}
            secondaryColor={secondaryColor}
            animationsEnabled={animationsEnabled && !paused}
            speed={speed}
          />
        </div>
      </div>

      {/* Interactive SVG Solar System */}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="relative z-10 h-full w-full select-none"
        role="img"
        aria-label="Interactive orbital map of projects"
      >
        <defs>
          <radialGradient id="orbitSunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="22%" stopColor="#e9d5ff" stopOpacity="0.95" />
            <stop offset="48%" stopColor={accentColor} stopOpacity="0.55" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
          </radialGradient>

          {projects.map((p) => (
            <radialGradient key={`grad_${p.id}`} id={`planetGrad_${p.id}`} cx="32%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="28%" stopColor={p.color} stopOpacity="1" />
              <stop offset="100%" stopColor="#090c17" stopOpacity="0.95" />
            </radialGradient>
          ))}
        </defs>

        {/* Distant Star Dust */}
        {bgStars.map((s, idx) => (
          <circle key={idx} cx={s.x} cy={s.y} r={s.r} fill="#e2e8f0" opacity={s.opacity} />
        ))}

        {/* Orbit Rings */}
        {planetPositions.map(({ project, rx, ry }) => {
          const isHighlighted = hoveredId === project.id || selectedProjectId === project.id;
          return (
            <ellipse
              key={`ring_${project.id}`}
              cx={cx}
              cy={cy}
              rx={rx}
              ry={ry}
              fill="none"
              stroke={isHighlighted ? project.color : "rgba(148, 163, 209, 0.22)"}
              strokeWidth={isHighlighted ? 1.6 : 1}
              strokeDasharray={project.status === "paused" ? "5 6" : undefined}
              opacity={isHighlighted ? 0.78 : 0.65}
              style={{ transition: "stroke 220ms ease, opacity 220ms ease" }}
            />
          );
        })}

        {/* Subtle Glowing Orbital Trails */}
        {planetPositions.map(({ project, rx, ry, angle }) => {
          const trailLength = 0.42;
          const x1 = cx + Math.cos(angle - trailLength) * rx;
          const y1 = cy + Math.sin(angle - trailLength) * ry;
          const x2 = cx + Math.cos(angle) * rx;
          const y2 = cy + Math.sin(angle) * ry;
          return (
            <path
              key={`trail_${project.id}`}
              d={`M ${x1} ${y1} A ${rx} ${ry} 0 0 1 ${x2} ${y2}`}
              fill="none"
              stroke={project.color}
              strokeWidth={2.4}
              strokeLinecap="round"
              opacity={hoveredId === project.id || selectedProjectId === project.id ? 0.75 : 0.34}
            />
          );
        })}

        {/* Central Sun Core */}
        <g transform={`translate(${cx}, ${cy})`}>
          <circle r={compact ? 58 : 74} fill="url(#orbitSunGlow)" />
          <circle
            r={compact ? 22 : 28}
            fill="#f5f3ff"
            opacity={0.95}
            style={{ filter: `drop-shadow(0 0 18px ${accentColor})` }}
          />
          <text
            y={compact ? 42 : 52}
            textAnchor="middle"
            className="fill-white/75 text-[10px] font-semibold tracking-[0.26em] uppercase"
          >
            CORE
          </text>
        </g>

        {/* Orbiting Planets (sorted back-to-front by depth) */}
        {sortedPlanets.map(({ project, x, y, radius }) => {
          const isSelected = selectedProjectId === project.id;
          const isHovered = hoveredId === project.id;
          const ringCircumference = 2 * Math.PI * (radius + 6);
          const dashOffset = ringCircumference * (1 - project.progress / 100);

          return (
            <g
              key={project.id}
              transform={`translate(${x}, ${y})`}
              className="cursor-pointer outline-none"
              role="button"
              tabIndex={0}
              aria-label={`Open project ${project.name}, ${project.progress}% complete`}
              onClick={() => onSelectProject(project.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectProject(project.id);
                }
              }}
              onMouseEnter={() => setHoveredId(project.id)}
              onMouseLeave={() => setHoveredId((prev) => (prev === project.id ? null : prev))}
              onFocus={() => setHoveredId(project.id)}
              onBlur={() => setHoveredId((prev) => (prev === project.id ? null : prev))}
            >
              {/* Hit area */}
              <circle r={radius + 14} fill="transparent" />

              {/* Atmosphere halo */}
              <circle
                r={radius + (isHovered || isSelected ? 16 : 9)}
                fill={project.color}
                opacity={isHovered || isSelected ? 0.28 : 0.14}
                style={{ transition: "opacity 200ms ease, r 200ms ease" }}
              />

              {/* Optional tilted planetary ring */}
              {project.hasRing && (
                <ellipse
                  rx={radius * 1.65}
                  ry={radius * 0.42}
                  fill="none"
                  stroke={project.color}
                  strokeWidth={2}
                  opacity={0.55}
                  transform="rotate(-18)"
                />
              )}

              {/* Progress arc ring */}
              <circle
                r={radius + 6}
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth={2}
              />
              <circle
                r={radius + 6}
                fill="none"
                stroke={project.color}
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={dashOffset}
                transform="rotate(-90)"
                opacity={0.95}
              />

              {/* Planet sphere */}
              <circle
                r={radius}
                fill={`url(#planetGrad_${project.id})`}
                stroke={isSelected || isHovered ? "#ffffff" : "rgba(255,255,255,0.22)"}
                strokeWidth={isSelected ? 2 : 0.9}
              />

              {/* Project label */}
              <text
                y={radius + 21}
                textAnchor="middle"
                className="fill-white/90 text-[11px] font-medium"
                style={{
                  textShadow: "0 2px 10px rgba(0,0,0,0.95)",
                }}
              >
                {project.name}
              </text>
              {!compact && (
                <text
                  y={radius + 34}
                  textAnchor="middle"
                  className="fill-slate-400 text-[9.5px] font-medium tabular-nums"
                  style={{ textShadow: "0 2px 8px rgba(0,0,0,0.95)" }}
                >
                  {project.progress}%
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Empty state */}
      {projects.length === 0 && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#070910]/55 p-6 text-center backdrop-blur-[2px]">
          <p className="font-display text-lg font-semibold text-foreground">
            Your universe is waiting
          </p>
          <p className="mt-1.5 max-w-xs text-xs text-muted-foreground">
            Launch your first project to place a glowing planet in orbit around your core.
          </p>
          {onCreateProject && (
            <button
              type="button"
              onClick={onCreateProject}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-[0_0_24px_-6px_var(--primary)] hover:bg-primary/90"
            >
              <Plus className="size-3.5" /> Launch Project
            </button>
          )}
        </div>
      )}

      {/* Hover HUD Tooltip */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.14 }}
            className="pointer-events-none absolute left-4 top-4 z-20 w-60 rounded-xl border border-border bg-[#0a0f1e]/92 p-3.5 backdrop-blur-xl shadow-2xl"
          >
            <div className="flex items-center gap-2">
              <span
                className="size-2.5 rounded-full"
                style={{
                  backgroundColor: hovered.project.color,
                  boxShadow: `0 0 10px ${hovered.project.color}`,
                }}
              />
              <p className="truncate font-display text-sm font-semibold text-foreground">
                {hovered.project.name}
              </p>
            </div>
            <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
              {hovered.project.description || "Click planet to inspect project telemetry."}
            </p>
            <div className="mt-2.5 flex items-center justify-between text-[11px]">
              <span className="text-muted-foreground">{hovered.project.category}</span>
              <span className="font-semibold text-foreground tabular-nums">
                {hovered.project.progress}%
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${hovered.project.progress}%`,
                  backgroundColor: hovered.project.color,
                }}
              />
            </div>
            {missionCounts && (
              <p className="mt-2 text-[10px] text-muted-foreground">
                {missionCounts.get(hovered.project.id)?.done ?? 0} /{" "}
                {missionCounts.get(hovered.project.id)?.total ?? 0} missions completed
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Orbital Controls */}
      <div className="absolute bottom-3.5 right-3.5 z-20 flex items-center gap-1.5 rounded-xl border border-border bg-[#0a0f1e]/85 p-1.5 backdrop-blur-md">
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Resume orbits" : "Pause orbits"}
          title={paused ? "Resume orbits" : "Pause orbits"}
          className="grid size-7 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
        >
          {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
        </button>
        {!compact && (
          <>
            <button
              type="button"
              onClick={() => setSpeed((s) => (s === 1 ? 2 : s === 2 ? 0.5 : 1))}
              title="Cycle orbit speed"
              className="rounded-lg px-2 py-1 font-mono text-[10px] font-medium text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
            >
              {speed}x
            </button>
            <span className="h-4 w-px bg-border" />
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.1).toFixed(2))))}
              aria-label="Zoom out"
              className="grid size-7 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
            >
              <ZoomOut className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
              aria-label="Zoom in"
              className="grid size-7 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
            >
              <ZoomIn className="size-3.5" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
