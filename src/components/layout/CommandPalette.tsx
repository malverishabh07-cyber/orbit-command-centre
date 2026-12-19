import { AnimatePresence, motion } from "framer-motion";
import {
  CornerDownLeft,
  Crosshair,
  Orbit,
  Plus,
  Search,
  Sparkles,
  Target,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useOrbit } from "@/context/OrbitContext";
import { ORBIT_NAV_ITEMS } from "@/components/layout/SidebarDock";

interface CommandAction {
  id: string;
  group: "Actions" | "Navigate" | "Projects";
  label: string;
  subtitle?: string;
  icon: typeof Orbit;
  keywords: string;
  run: () => void;
}

/**
 * Keyboard-driven Command Palette (Ctrl+K / Cmd+K).
 * Inspired by 21st.dev Command Palette components.
 */
export function CommandPalette() {
  const {
    commandOpen,
    setCommandOpen,
    setRoute,
    openModal,
    data,
    setSelectedProjectId,
  } = useOrbit();

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (commandOpen) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [commandOpen]);

  const actions = useMemo<CommandAction[]>(() => {
    const close = () => setCommandOpen(false);
    const list: CommandAction[] = [
      {
        id: "act_mission",
        group: "Actions",
        label: "Create a new mission",
        subtitle: "Add a task with priority and due date",
        icon: Target,
        keywords: "new task mission todo add",
        run: () => {
          close();
          openModal({ type: "mission" });
        },
      },
      {
        id: "act_project",
        group: "Actions",
        label: "Create a new project",
        subtitle: "Launch a new orbiting planet in Universe",
        icon: Orbit,
        keywords: "new project planet create universe",
        run: () => {
          close();
          openModal({ type: "project" });
        },
      },
      {
        id: "act_idea",
        group: "Actions",
        label: "Capture an idea",
        subtitle: "Save a thought node into Idea Nebula",
        icon: Sparkles,
        keywords: "idea nebula note capture thought",
        run: () => {
          close();
          openModal({ type: "idea" });
        },
      },
      {
        id: "act_focus",
        group: "Actions",
        label: "Open Focus Mode",
        subtitle: "Launch Pomodoro countdown chamber",
        icon: Crosshair,
        keywords: "focus pomodoro timer deep work",
        run: () => {
          close();
          setRoute("focus");
        },
      },
    ];

    for (const nav of ORBIT_NAV_ITEMS) {
      list.push({
        id: `nav_${nav.id}`,
        group: "Navigate",
        label: `Go to ${nav.label}`,
        icon: nav.icon,
        keywords: `navigate open ${nav.label.toLowerCase()}`,
        run: () => {
          close();
          setRoute(nav.id);
        },
      });
    }

    for (const project of data.projects) {
      list.push({
        id: `prj_${project.id}`,
        group: "Projects",
        label: project.name,
        subtitle: `${project.category} · ${project.progress}% complete`,
        icon: Plus,
        keywords: `project ${project.name.toLowerCase()} ${project.category.toLowerCase()}`,
        run: () => {
          close();
          setSelectedProjectId(project.id);
          setRoute("universe");
        },
      });
    }

    return list;
  }, [data.projects, openModal, setCommandOpen, setRoute, setSelectedProjectId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        (a.subtitle?.toLowerCase().includes(q) ?? false) ||
        a.keywords.includes(q),
    );
  }, [actions, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!commandOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setCommandOpen(false);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (filtered.length > 0 ? (i + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) =>
          filtered.length > 0 ? (i - 1 + filtered.length) % filtered.length : 0,
        );
      } else if (e.key === "Enter" && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex]!.run();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [commandOpen, filtered, activeIndex, setCommandOpen]);

  const groups: Array<"Actions" | "Navigate" | "Projects"> = ["Actions", "Navigate", "Projects"];

  return (
    <AnimatePresence>
      {commandOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCommandOpen(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="orbit-card relative z-10 w-full max-w-xl overflow-hidden rounded-2xl shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-border px-4 py-3.5">
              <Search className="size-4 shrink-0 text-primary" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command, page, or project..."
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <kbd className="shrink-0 rounded border border-border bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                ESC
              </kbd>
            </div>

            <div className="max-h-[340px] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  No commands match &ldquo;{query}&rdquo;.
                </p>
              ) : (
                groups.map((group) => {
                  const items = filtered.filter((a) => a.group === group);
                  if (items.length === 0) return null;
                  return (
                    <div key={group} className="mb-2 last:mb-0">
                      <p className="px-3 py-1.5 text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                        {group}
                      </p>
                      {items.map((item) => {
                        const globalIdx = filtered.findIndex((f) => f.id === item.id);
                        const selected = globalIdx === activeIndex;
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onMouseEnter={() => setActiveIndex(globalIdx)}
                            onClick={item.run}
                            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                              selected
                                ? "border border-primary/35 bg-primary/15 text-foreground"
                                : "border border-transparent text-foreground/85 hover:bg-white/[0.04]"
                            }`}
                          >
                            <span
                              className={`grid size-8 shrink-0 place-items-center rounded-lg ${
                                selected ? "bg-primary/25 text-primary" : "bg-white/[0.04] text-muted-foreground"
                              }`}
                            >
                              <Icon className="size-4" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium">{item.label}</p>
                              {item.subtitle && (
                                <p className="truncate text-[11px] text-muted-foreground">
                                  {item.subtitle}
                                </p>
                              )}
                            </div>
                            {selected && <CornerDownLeft className="size-3.5 text-primary" />}
                          </button>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-border bg-black/25 px-4 py-2 text-[11px] text-muted-foreground">
              <div className="flex items-center gap-3">
                <span>↑↓ navigate</span>
                <span>↵ execute</span>
              </div>
              <span>ORBIT Command</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
