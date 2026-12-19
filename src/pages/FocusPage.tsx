import { motion } from "framer-motion";
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useOrbit } from "@/context/OrbitContext";
import type { FocusMode } from "@/types/orbit";
import { formatRelativeTime } from "@/utils/metrics";
import { playOrbitChime } from "@/utils/sound";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const MODE_LABELS: Record<FocusMode, { label: string; color: string }> = {
  focus: { label: "Focus Session", color: "#a855f7" },
  shortBreak: { label: "Short Break", color: "#22d3ee" },
  longBreak: { label: "Long Break", color: "#60a5fa" },
};

export function FocusPage() {
  const { data, logFocusSession, deleteFocusSession, updateSettings } = useOrbit();

  const [mode, setMode] = useState<FocusMode>("focus");
  const [label, setLabel] = useState("Deep work sprint");
  const [projectId, setProjectId] = useState<string>("");
  const [fullscreen, setFullscreen] = useState(false);

  const durationMinutesFor = (m: FocusMode) => {
    if (m === "focus") return data.settings.focusDuration;
    if (m === "shortBreak") return data.settings.shortBreakDuration;
    return data.settings.longBreakDuration;
  };

  const totalSeconds = durationMinutesFor(mode) * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [running, setRunning] = useState(false);
  const completedRef = useRef(false);

  // Sync timer duration when mode or custom duration changes while paused
  useEffect(() => {
    if (!running) {
      setSecondsLeft(totalSeconds);
      completedRef.current = false;
    }
  }, [totalSeconds, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  // Countdown tick
  useEffect(() => {
    if (!running) return undefined;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          if (!completedRef.current) {
            completedRef.current = true;
            setRunning(false);
            playOrbitChime(data.settings.soundEnabled);
            logFocusSession(
              mode,
              durationMinutesFor(mode),
              label,
              projectId || null,
            );
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running, mode, label, projectId, data.settings.soundEnabled, logFocusSession]); // eslint-disable-line react-hooks/exhaustive-deps

  const progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;
  const radius = 128;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const activeColor = MODE_LABELS[mode].color;

  const particles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        left: `${(i * 37 + 11) % 92}%`,
        top: `${(i * 29 + 17) % 88}%`,
        size: 2 + (i % 3),
        duration: 5 + (i % 4) * 1.6,
      })),
    [],
  );

  const handleReset = () => {
    setRunning(false);
    completedRef.current = false;
    setSecondsLeft(totalSeconds);
  };

  const handleSwitchMode = (next: FocusMode) => {
    setRunning(false);
    completedRef.current = false;
    setMode(next);
    setSecondsLeft(durationMinutesFor(next) * 60);
  };

  return (
    <div
      className={
        fullscreen
          ? "fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-y-auto bg-[#05070e] p-6"
          : "grid gap-6 xl:grid-cols-[1.35fr_0.9fr]"
      }
    >
      {/* Main Focus Chamber */}
      <section
        className={`relative flex flex-col items-center justify-center overflow-hidden rounded-3xl border border-border bg-[#060914]/90 p-8 sm:p-10 ${
          fullscreen ? "w-full max-w-2xl" : "min-h-[540px]"
        }`}
        style={{
          backgroundImage: `radial-gradient(circle at 50% 45%, ${activeColor}22, transparent 58%)`,
        }}
      >
        {/* Subtle Ambient Particles */}
        {data.settings.animationsEnabled &&
          particles.map((p, idx) => (
            <motion.span
              key={idx}
              aria-hidden="true"
              className="pointer-events-none absolute rounded-full opacity-40"
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
                backgroundColor: idx % 2 === 0 ? activeColor : "#ffffff",
              }}
              animate={{
                y: [0, -18, 0],
                opacity: [0.18, 0.55, 0.18],
              }}
              transition={{
                duration: p.duration,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}

        {/* Top controls */}
        <div className="relative z-10 mb-8 flex w-full items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-border bg-black/35 p-1 backdrop-blur-md">
            {(["focus", "shortBreak", "longBreak"] as FocusMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => handleSwitchMode(m)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  mode === m
                    ? "bg-white/[0.12] text-foreground shadow"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {MODE_LABELS[m].label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => updateSettings({ soundEnabled: !data.settings.soundEnabled })}
              aria-label={data.settings.soundEnabled ? "Mute chime" : "Enable chime"}
              className="grid size-9 place-items-center rounded-xl border border-border bg-black/35 text-muted-foreground hover:text-foreground"
            >
              {data.settings.soundEnabled ? (
                <Volume2 className="size-4" />
              ) : (
                <VolumeX className="size-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setFullscreen((f) => !f)}
              aria-label={fullscreen ? "Exit fullscreen focus" : "Enter fullscreen focus"}
              className="grid size-9 place-items-center rounded-xl border border-border bg-black/35 text-muted-foreground hover:text-foreground"
            >
              {fullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
            </button>
          </div>
        </div>

        {/* Circular Animated Countdown */}
        <div className="relative z-10 grid size-[290px] place-items-center sm:size-[316px]">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 300 300">
            <circle
              cx="150"
              cy="150"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="10"
            />
            <circle
              cx="150"
              cy="150"
              r={radius}
              fill="none"
              stroke={activeColor}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{
                transition: "stroke-dashoffset 600ms linear, stroke 250ms ease",
                filter: `drop-shadow(0 0 14px ${activeColor})`,
              }}
            />
          </svg>
          <div className="absolute flex flex-col items-center text-center">
            <span
              className="text-[11px] font-semibold tracking-[0.22em] uppercase"
              style={{ color: activeColor }}
            >
              {running ? "In Orbit" : secondsLeft === 0 ? "Complete" : "Standby"}
            </span>
            <p className="mt-1 font-display text-6xl font-semibold tracking-tight text-foreground tabular-nums sm:text-7xl">
              {mm}:{ss}
            </p>
            <p className="mt-2 max-w-[180px] truncate text-xs text-muted-foreground">
              {label || MODE_LABELS[mode].label}
            </p>
          </div>
        </div>

        {/* Session Controls */}
        <div className="relative z-10 mt-8 flex items-center gap-3">
          <Button
            type="button"
            size="lg"
            onClick={() => {
              if (secondsLeft === 0) {
                setSecondsLeft(totalSeconds);
                completedRef.current = false;
              }
              setRunning((r) => !r);
            }}
            className="h-12 min-w-[152px] gap-2 rounded-2xl text-sm font-semibold text-white shadow-xl"
            style={{
              backgroundColor: activeColor,
              boxShadow: `0 0 32px -8px ${activeColor}`,
            }}
          >
            {running ? (
              <>
                <Pause className="size-4" /> Pause
              </>
            ) : (
              <>
                <Play className="size-4" /> Start
              </>
            )}
          </Button>
          <Button
            type="button"
            size="lg"
            variant="outline"
            onClick={handleReset}
            aria-label="Reset timer"
            className="h-12 w-12 rounded-2xl p-0"
          >
            <RotateCcw className="size-4" />
          </Button>
        </div>

        {/* Quick task / project link */}
        {!fullscreen && (
          <div className="relative z-10 mt-7 grid w-full max-w-md gap-2.5 sm:grid-cols-2">
            <Input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Session objective..."
              aria-label="Session objective"
              className="h-9 bg-black/30 text-xs"
            />
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              aria-label="Link project"
              className="h-9 rounded-md border border-input bg-[#0b101d] px-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">No project linked</option>
              {data.projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </section>

      {/* Right Column: Custom Durations + Session History */}
      {!fullscreen && (
        <aside className="flex flex-col gap-5">
          <div className="orbit-card rounded-2xl p-5">
            <h2 className="font-display text-base font-semibold text-foreground">
              Session Durations
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Customize Pomodoro intervals (minutes)
            </p>
            <div className="mt-4 grid grid-cols-3 gap-3">
              <label className="space-y-1.5 text-[11px] text-muted-foreground">
                <span>Focus</span>
                <Input
                  type="number"
                  min={1}
                  max={120}
                  value={data.settings.focusDuration}
                  onChange={(e) =>
                    updateSettings({
                      focusDuration: Math.min(120, Math.max(1, Number(e.target.value) || 25)),
                    })
                  }
                  className="bg-black/30 font-mono text-sm tabular-nums"
                />
              </label>
              <label className="space-y-1.5 text-[11px] text-muted-foreground">
                <span>Short</span>
                <Input
                  type="number"
                  min={1}
                  max={30}
                  value={data.settings.shortBreakDuration}
                  onChange={(e) =>
                    updateSettings({
                      shortBreakDuration: Math.min(30, Math.max(1, Number(e.target.value) || 5)),
                    })
                  }
                  className="bg-black/30 font-mono text-sm tabular-nums"
                />
              </label>
              <label className="space-y-1.5 text-[11px] text-muted-foreground">
                <span>Long</span>
                <Input
                  type="number"
                  min={5}
                  max={60}
                  value={data.settings.longBreakDuration}
                  onChange={(e) =>
                    updateSettings({
                      longBreakDuration: Math.min(60, Math.max(5, Number(e.target.value) || 15)),
                    })
                  }
                  className="bg-black/30 font-mono text-sm tabular-nums"
                />
              </label>
            </div>
          </div>

          <div className="orbit-card flex flex-1 flex-col rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-foreground">
                Session History
              </h2>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {data.focusSessions.length} logged
              </span>
            </div>

            {data.focusSessions.length === 0 ? (
              <p className="py-10 text-center text-xs text-muted-foreground">
                Complete your first timer orbit to record session history.
              </p>
            ) : (
              <ul className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
                {data.focusSessions.slice(0, 14).map((s) => {
                  const prj = data.projects.find((p) => p.id === s.projectId);
                  return (
                    <li
                      key={s.id}
                      className="group flex items-center justify-between gap-2 rounded-xl border border-border bg-white/[0.02] px-3 py-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-foreground">{s.label}</p>
                        <div className="mt-0.5 flex items-center gap-2 text-[10px] text-muted-foreground">
                          <span className="capitalize">{s.mode === "focus" ? "Focus" : "Break"}</span>
                          <span>•</span>
                          <span className="font-mono tabular-nums">{s.durationMinutes}m</span>
                          {prj && (
                            <>
                              <span>•</span>
                              <span style={{ color: prj.color }}>{prj.name}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <span className="shrink-0 text-[10px] text-muted-foreground">
                        {formatRelativeTime(s.completedAt)}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteFocusSession(s.id)}
                        aria-label="Delete session log"
                        className="grid size-6 shrink-0 place-items-center rounded text-muted-foreground opacity-60 hover:bg-rose-500/15 hover:text-rose-400 hover:opacity-100"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}
