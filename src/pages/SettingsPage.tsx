import { Cloud, Database, LogOut, Palette, RotateCcw, Sparkles, Trash2, User } from "lucide-react";
import { useEffect, useState } from "react";
import { useOrbit } from "@/context/OrbitContext";
import { useAuth } from "@/context/AuthContext";
import { ACCENT_COLORS, type AccentPreset, type OrbitTheme } from "@/types/orbit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

const THEMES: Array<{ id: OrbitTheme; label: string; desc: string; swatch: string }> = [
  { id: "cosmos", label: "Deep Cosmos", desc: "Signature #070910 navy space", swatch: "#070910" },
  { id: "nebula", label: "Violet Nebula", desc: "Rich purple atmospheric haze", swatch: "#110b24" },
  { id: "void", label: "Obsidian Void", desc: "Ultra-dark high-contrast cockpit", swatch: "#04060b" },
];

export function SettingsPage() {
  const { data, profile, syncing, updateSettings, removeSampleData, restoreSampleData, resetAllData } =
    useOrbit();
  const { user, signOut } = useAuth();
  const [nameInput, setNameInput] = useState(data.settings.userName);
  const [confirmClearSample, setConfirmClearSample] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setNameInput(data.settings.userName);
  }, [data.settings.userName]);

  const handleSaveName = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    void updateSettings({ userName: trimmed });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Cloud Account */}
      <section className="orbit-card rounded-2xl p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            {profile?.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={data.settings.userName}
                className="size-12 rounded-full border border-primary/40 object-cover"
              />
            ) : (
              <span className="grid size-12 place-items-center rounded-full border border-primary/40 bg-primary/15 text-primary">
                <User className="size-5" />
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate font-display text-base font-semibold text-foreground">
                {data.settings.userName}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user?.email ?? profile?.email ?? "Authenticated Commander"}
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-emerald-400">
                <Cloud className="size-3" />
                {syncing ? "Syncing with Supabase..." : "Synced to Supabase Cloud"}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void signOut()}
            className="gap-1.5 border-border hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
          >
            <LogOut className="size-3.5" /> Sign out
          </Button>
        </div>
      </section>

      {/* Profile */}
      <section className="orbit-card rounded-2xl p-6">
        <div className="mb-4 flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl bg-primary/15 text-primary">
            <User className="size-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold text-foreground">
              Commander Identity
            </h2>
            <p className="text-xs text-muted-foreground">Displayed in your daily command greeting</p>
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="orbit-username">Display name</Label>
            <Input
              id="orbit-username"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              maxLength={40}
              className="bg-black/30"
            />
          </div>
          <Button
            type="button"
            onClick={handleSaveName}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Save name
          </Button>
        </div>
      </section>

      {/* Visual Appearance */}
      <section className="orbit-card space-y-6 rounded-2xl p-6">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl bg-accent/15 text-accent">
            <Palette className="size-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold text-foreground">
              Appearance &amp; Theme
            </h2>
            <p className="text-xs text-muted-foreground">
              Switch accent glow and cosmic backdrop surface
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          <Label>Accent colour</Label>
          <div className="grid gap-2.5 sm:grid-cols-5">
            {(Object.keys(ACCENT_COLORS) as AccentPreset[]).map((preset) => {
              const info = ACCENT_COLORS[preset];
              const active = data.settings.accent === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => updateSettings({ accent: preset })}
                  className={`flex items-center gap-2.5 rounded-xl border p-3 text-left text-xs font-medium transition-all ${
                    active
                      ? "border-white/40 bg-white/[0.08] text-foreground"
                      : "border-border bg-white/[0.02] text-muted-foreground hover:border-white/20 hover:text-foreground"
                  }`}
                >
                  <span
                    className="size-4 shrink-0 rounded-full"
                    style={{
                      backgroundColor: info.primary,
                      boxShadow: `0 0 12px ${info.primary}`,
                    }}
                  />
                  <span className="truncate">{info.label.split(" ")[1] ?? info.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <Label>Space theme</Label>
          <div className="grid gap-3 sm:grid-cols-3">
            {THEMES.map((theme) => {
              const active = data.settings.theme === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => updateSettings({ theme: theme.id })}
                  className={`flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-all ${
                    active
                      ? "border-primary/50 bg-primary/10 text-foreground"
                      : "border-border bg-white/[0.02] text-muted-foreground hover:border-white/20"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-xs font-semibold text-foreground">{theme.label}</span>
                    <span
                      className="size-4 rounded-full border border-white/20"
                      style={{ backgroundColor: theme.swatch }}
                    />
                  </div>
                  <span className="text-[11px] text-muted-foreground">{theme.desc}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Experience Toggles */}
      <section className="orbit-card space-y-4 rounded-2xl p-6">
        <div className="mb-2 flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl bg-blue-500/15 text-blue-400">
            <Sparkles className="size-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold text-foreground">
              Motion &amp; Notifications
            </h2>
            <p className="text-xs text-muted-foreground">
              Tune orbital animations, telemetry toasts, and focus chimes
            </p>
          </div>
        </div>

        <SettingToggle
          label="Orbital animations & starfield"
          description="Enable smooth orbital trajectories, floating particles, and page transitions."
          checked={data.settings.animationsEnabled}
          onCheckedChange={(checked) => updateSettings({ animationsEnabled: checked })}
        />
        <SettingToggle
          label="Notification alerts"
          description="Record mission completions, project launches, and focus sessions in your alert feed."
          checked={data.settings.notificationsEnabled}
          onCheckedChange={(checked) => updateSettings({ notificationsEnabled: checked })}
        />
        <SettingToggle
          label="Focus completion chime"
          description="Play a gentle harmonic tone when a Pomodoro interval reaches zero."
          checked={data.settings.soundEnabled}
          onCheckedChange={(checked) => updateSettings({ soundEnabled: checked })}
        />
      </section>

      {/* Data Management */}
      <section className="orbit-card space-y-4 rounded-2xl p-6">
        <div className="mb-2 flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <Database className="size-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold text-foreground">
              Local Data Management
            </h2>
            <p className="text-xs text-muted-foreground">
              Stored securely in your private Supabase account with Row Level Security enabled.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <DataCount label="Projects" value={data.projects.length} />
          <DataCount label="Missions" value={data.missions.length} />
          <DataCount label="Ideas" value={data.ideas.length} />
          <DataCount label="Focus Logs" value={data.focusSessions.length} />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          {data.hasSampleData && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => setConfirmClearSample(true)}
            >
              <Trash2 className="size-3.5" /> Remove sample data
            </Button>
          )}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="gap-1.5"
            onClick={restoreSampleData}
          >
            <RotateCcw className="size-3.5" /> Load sample universe
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5 border-rose-500/35 text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
            onClick={() => setConfirmReset(true)}
          >
            <Trash2 className="size-3.5" /> Reset all data
          </Button>
        </div>
      </section>

      <ConfirmDialog
        open={confirmClearSample}
        onClose={() => setConfirmClearSample(false)}
        title="Remove sample data?"
        description="This clears all preloaded sample projects, missions, ideas, and focus sessions while keeping your preferences."
        confirmLabel="Clear sample data"
        onConfirm={removeSampleData}
      />
      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset all ORBIT data?"
        description="This permanently wipes your LocalStorage workspace, including every project, mission, idea, focus log, and preference."
        confirmLabel="Reset workspace"
        onConfirm={() => {
          resetAllData();
          setNameInput("Commander");
        }}
      />
    </div>
  );
}

function SettingToggle({
  label,
  description,
  checked,
  onCheckedChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (val: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-white/[0.02] px-4 py-3">
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} aria-label={label} />
    </div>
  );
}

function DataCount({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border bg-white/[0.02] px-3.5 py-2.5">
      <p className="font-display text-xl font-semibold text-foreground tabular-nums">{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}
