import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  LayoutGrid,
  LogOut,
  Orbit,
  Settings,
  Sparkles,
  Target,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { useOrbit } from "@/context/OrbitContext";
import { useAuth } from "@/context/AuthContext";
import type { OrbitRoute } from "@/types/orbit";

interface NavItem {
  id: OrbitRoute;
  label: string;
  icon: typeof LayoutGrid;
  shortcut: string;
}

export const ORBIT_NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "Overview", icon: LayoutGrid, shortcut: "1" },
  { id: "universe", label: "Universe", icon: Orbit, shortcut: "2" },
  { id: "missions", label: "Missions", icon: Target, shortcut: "3" },
  { id: "ideas", label: "Idea Nebula", icon: Sparkles, shortcut: "4" },
  { id: "focus", label: "Focus", icon: Crosshair, shortcut: "5" },
  { id: "analytics", label: "Analytics", icon: BarChart3, shortcut: "6" },
  { id: "settings", label: "Settings", icon: Settings, shortcut: "7" },
];

export function OrbitLogo({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <div className="flex items-center gap-3 overflow-hidden">
      <div className="relative grid size-10 shrink-0 place-items-center rounded-xl border border-primary/40 bg-primary/15 shadow-[0_0_24px_-6px_var(--primary)]">
        <span className="size-2.5 rounded-full bg-primary shadow-[0_0_12px_var(--primary)]" />
        <span
          className="absolute inset-1 rounded-full border border-accent/60"
          style={{
            transform: "rotate(-28deg) scaleY(0.45)",
          }}
        />
      </div>
      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: "auto" }}
            exit={{ opacity: 0, width: 0 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col overflow-hidden whitespace-nowrap"
          >
            <span className="font-display text-base font-bold tracking-[0.2em] text-foreground">
              ORBIT
            </span>
            <span className="text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
              Mission Control
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Floating vertical left navigation dock with active pill indicator, tooltips,
 * collapse toggle, and mobile bottom bar + drawer.
 * Inspired by 21st.dev Dot Nav Dock & Aceternity Sidebar.
 */
export function SidebarDock() {
  const { route, setRoute, data, profile, updateSettings, setCommandOpen } = useOrbit();
  const { signOut } = useAuth();
  const collapsed = data.settings.sidebarCollapsed;
  const [drawerOpen, setDrawerOpen] = useState(false);

  const pendingMissions = data.missions.filter((m) => !m.completed).length;

  return (
    <>
      {/* Desktop Floating Vertical Dock */}
      <aside
        aria-label="Primary navigation"
        className={`fixed left-4 top-4 bottom-4 z-30 hidden flex-col rounded-2xl border border-border bg-[#0a0f1d]/82 p-3 backdrop-blur-xl transition-[width] duration-300 ease-out lg:flex ${
          collapsed ? "w-[74px]" : "w-[228px]"
        }`}
        style={{
          boxShadow:
            "0 1px 0 0 rgba(255,255,255,0.05) inset, 0 24px 60px -24px rgba(0,0,0,0.85)",
        }}
      >
        <div className={`mb-6 flex items-center ${collapsed ? "justify-center" : "justify-between px-1"}`}>
          <button
            type="button"
            onClick={() => setRoute("overview")}
            className="orbit-focus-glow rounded-xl text-left"
            title="ORBIT Overview"
          >
            <OrbitLogo collapsed={collapsed} />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1.5">
          {ORBIT_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            const badgeCount = item.id === "missions" && pendingMissions > 0 ? pendingMissions : null;

            return (
              <div key={item.id} className="group relative">
                <button
                  type="button"
                  onClick={() => setRoute(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`orbit-focus-glow relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    collapsed ? "justify-center" : ""
                  } ${
                    active
                      ? "text-foreground"
                      : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="orbit-active-nav"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-xl border border-primary/35 bg-primary/14 shadow-[0_0_24px_-8px_var(--primary)]"
                    />
                  )}
                  <Icon
                    className={`relative z-10 size-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                      active ? "text-primary" : ""
                    }`}
                  />
                  {!collapsed && (
                    <>
                      <span className="relative z-10 flex-1 truncate text-left">{item.label}</span>
                      {badgeCount !== null && (
                        <span className="relative z-10 rounded-full border border-primary/30 bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-primary tabular-nums">
                          {badgeCount}
                        </span>
                      )}
                    </>
                  )}
                  {collapsed && badgeCount !== null && (
                    <span className="absolute right-2 top-2 z-10 size-1.5 rounded-full bg-primary" />
                  )}
                </button>

                {/* Tooltip when collapsed */}
                {collapsed && (
                  <div className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg border border-border bg-[#0d1220] px-2.5 py-1.5 text-xs font-medium text-foreground opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100">
                    {item.label}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="mt-4 flex flex-col gap-2 border-t border-border pt-3">
          {!collapsed && (
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="orbit-focus-glow flex items-center justify-between rounded-xl border border-border bg-white/[0.03] px-3 py-2 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              <span>Command</span>
              <kbd className="rounded border border-border bg-black/40 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                ⌘K
              </kbd>
            </button>
          )}
          <div
            className={`flex items-center gap-2 rounded-xl border border-border/80 bg-white/[0.02] p-1.5 ${
              collapsed ? "flex-col justify-center" : ""
            }`}
          >
            {profile?.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={data.settings.userName}
                className="size-7 shrink-0 rounded-lg object-cover"
              />
            ) : (
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary/20 text-[11px] font-semibold text-primary uppercase">
                {data.settings.userName.slice(0, 1)}
              </span>
            )}
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-medium text-foreground">
                  {data.settings.userName}
                </p>
                {profile?.email && (
                  <p className="truncate text-[9.5px] text-muted-foreground">{profile.email}</p>
                )}
              </div>
            )}
            <button
              type="button"
              onClick={() => void signOut()}
              aria-label="Sign out"
              title="Sign out"
              className="grid size-7 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-rose-500/15 hover:text-rose-400"
            >
              <LogOut className="size-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => void updateSettings({ sidebarCollapsed: !collapsed })}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand navigation" : "Collapse navigation"}
            className={`orbit-focus-glow flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-foreground ${
              collapsed ? "justify-center" : ""
            }`}
          >
            {collapsed ? (
              <ChevronRight className="size-4" />
            ) : (
              <>
                <ChevronLeft className="size-4" />
                <span>Collapse dock</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-3 left-3 right-3 z-40 flex items-center justify-around rounded-2xl border border-border bg-[#0a0f1d]/90 px-2 py-1.5 backdrop-blur-xl lg:hidden"
        style={{
          boxShadow: "0 16px 40px -12px rgba(0,0,0,0.9)",
        }}
      >
        {ORBIT_NAV_ITEMS.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = route === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setRoute(item.id)}
              aria-current={active ? "page" : undefined}
              className={`relative flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[10px] font-medium transition-colors ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="orbit-mobile-active"
                  className="absolute inset-0 rounded-xl bg-primary/14"
                />
              )}
              <Icon className="relative z-10 size-[18px]" />
              <span className="relative z-10">{item.label.split(" ")[0]}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open more navigation"
          className="flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[10px] font-medium text-muted-foreground"
        >
          <Menu className="size-[18px]" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="orbit-glass absolute bottom-0 right-0 top-0 flex w-72 flex-col p-5"
            >
              <div className="mb-6 flex items-center justify-between">
                <OrbitLogo />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="grid size-8 place-items-center rounded-lg border border-border text-muted-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="flex flex-col gap-1.5">
                {ORBIT_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = route === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setRoute(item.id);
                        setDrawerOpen(false);
                      }}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? "border border-primary/35 bg-primary/14 text-foreground"
                          : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
                      }`}
                    >
                      <Icon className={`size-[18px] ${active ? "text-primary" : ""}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
