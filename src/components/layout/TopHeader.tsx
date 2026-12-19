import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  CheckCheck,
  Crosshair,
  Orbit,
  Plus,
  Search,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useOrbit } from "@/context/OrbitContext";
import {
  computeProductivityScore,
  formatRelativeTime,
  getGreeting,
  getMotivationalMessage,
} from "@/utils/metrics";
import { Button } from "@/components/ui/button";

export function TopHeader() {
  const {
    data,
    route,
    setRoute,
    openModal,
    setCommandOpen,
    unreadCount,
    markAllNotificationsRead,
    clearNotifications,
  } = useOrbit();

  const [notifOpen, setNotifOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const quickRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (quickRef.current && !quickRef.current.contains(e.target as Node)) {
        setQuickOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const score = computeProductivityScore(data.projects, data.missions, data.focusSessions);
  const todayStr = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const isOverview = route === "overview";
  const pageTitles: Record<typeof route, { title: string; subtitle: string }> = {
    overview: {
      title: `${getGreeting()}, ${data.settings.userName}`,
      subtitle: getMotivationalMessage(score),
    },
    universe: {
      title: "Your Universe",
      subtitle: `${data.projects.length} project${data.projects.length === 1 ? "" : "s"} in orbital telemetry`,
    },
    missions: {
      title: "Missions",
      subtitle: `${data.missions.filter((m) => !m.completed).length} active objectives · ${data.missions.filter((m) => m.completed).length} accomplished`,
    },
    ideas: {
      title: "Idea Nebula",
      subtitle: `${data.ideas.length} glowing thought node${data.ideas.length === 1 ? "" : "s"} mapped across your constellation`,
    },
    focus: {
      title: "Focus Chamber",
      subtitle: "Distraction-free deep work with customizable Pomodoro orbits",
    },
    analytics: {
      title: "Analytics",
      subtitle: "Live metrics computed directly from your projects, missions, and focus logs",
    },
    settings: {
      title: "Settings",
      subtitle: "Personalize your ORBIT interface, accents, timers, and stored telemetry",
    },
  };

  const current = pageTitles[route];

  return (
    <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        {isOverview && (
          <p className="mb-1 text-xs font-medium tracking-[0.14em] text-accent/90 uppercase">
            {todayStr}
          </p>
        )}
        <h1 className="truncate font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {current.title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{current.subtitle}</p>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        {/* Command palette trigger */}
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          aria-label="Open command palette"
          className="orbit-focus-glow hidden h-10 items-center gap-2.5 rounded-xl border border-border bg-[#0d1220]/75 px-3.5 text-xs text-muted-foreground backdrop-blur-md transition-colors hover:border-primary/40 hover:text-foreground sm:flex"
        >
          <Search className="size-3.5" />
          <span>Jump or create...</span>
          <kbd className="rounded border border-border bg-black/40 px-1.5 py-0.5 font-mono text-[10px]">
            ⌘K
          </kbd>
        </button>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Notifications"
            className="orbit-focus-glow relative grid size-10 place-items-center rounded-xl border border-border bg-[#0d1220]/75 text-muted-foreground backdrop-blur-md transition-colors hover:border-primary/40 hover:text-foreground"
          >
            <Bell className="size-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-accent" />
              </span>
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.96 }}
                transition={{ duration: 0.16 }}
                className="orbit-card absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl p-3 shadow-2xl"
              >
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="text-xs font-semibold tracking-wider text-foreground uppercase">
                    Telemetry Alerts
                  </span>
                  <div className="flex items-center gap-1">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] text-accent hover:bg-white/[0.05]"
                      >
                        <CheckCheck className="size-3" /> Read
                      </button>
                    )}
                    {data.notifications.length > 0 && (
                      <button
                        type="button"
                        onClick={clearNotifications}
                        aria-label="Clear notifications"
                        className="rounded-md p-1 text-muted-foreground hover:bg-white/[0.05] hover:text-rose-400"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    )}
                  </div>
                </div>
                {data.notifications.length === 0 ? (
                  <p className="py-6 text-center text-xs text-muted-foreground">
                    No active alerts. All systems nominal.
                  </p>
                ) : (
                  <div className="max-h-64 space-y-1.5 overflow-y-auto">
                    {data.notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`rounded-xl border px-3 py-2 text-xs ${
                          n.read
                            ? "border-transparent bg-white/[0.02] text-muted-foreground"
                            : "border-primary/25 bg-primary/8 text-foreground"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-medium">{n.title}</span>
                          <span className="shrink-0 text-[10px] text-muted-foreground">
                            {formatRelativeTime(n.timestamp)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">{n.detail}</p>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Quick Action Menu */}
        <div ref={quickRef} className="relative">
          <Button
            type="button"
            onClick={() => setQuickOpen((prev) => !prev)}
            className="h-10 gap-2 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-[0_0_24px_-6px_var(--primary)] hover:bg-primary/90"
          >
            <Plus className="size-4" />
            <span>Quick Launch</span>
          </Button>
          <AnimatePresence>
            {quickOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.96 }}
                transition={{ duration: 0.16 }}
                className="orbit-card absolute right-0 top-12 z-50 w-52 space-y-1 rounded-2xl p-2 shadow-2xl"
              >
                <QuickActionItem
                  icon={Orbit}
                  label="New Project"
                  onClick={() => {
                    setQuickOpen(false);
                    openModal({ type: "project" });
                  }}
                />
                <QuickActionItem
                  icon={Target}
                  label="New Mission"
                  onClick={() => {
                    setQuickOpen(false);
                    openModal({ type: "mission" });
                  }}
                />
                <QuickActionItem
                  icon={Sparkles}
                  label="Capture Idea"
                  onClick={() => {
                    setQuickOpen(false);
                    openModal({ type: "idea" });
                  }}
                />
                <div className="my-1 border-t border-border" />
                <QuickActionItem
                  icon={Crosshair}
                  label="Start Focus Mode"
                  onClick={() => {
                    setQuickOpen(false);
                    setRoute("focus");
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}

function QuickActionItem({
  icon: Icon,
  label,
  onClick,
}: {
  icon: typeof Orbit;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-foreground/90 transition-colors hover:bg-primary/15 hover:text-foreground"
    >
      <Icon className="size-4 text-primary" />
      <span>{label}</span>
    </button>
  );
}
