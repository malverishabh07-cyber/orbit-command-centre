import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Orbit,
  Sparkles,
  Target,
  User,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";
import { StarfieldCanvas } from "@/components/ui/StarfieldCanvas";
import { OrbitSphere3D } from "@/components/ui/OrbitSphere3D";
import { OrbitLogo } from "@/components/layout/SidebarDock";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function GoogleIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46c-.28 1.5-1.12 2.77-2.39 3.62v3.01h3.87c2.26-2.08 3.58-5.15 3.58-8.84z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.87-3.01c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.28v3.11C3.25 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.37-2.28V6.61H1.28A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l3.99-3.11z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.79l3.44-3.44C17.95 1.19 15.23 0 12 0 7.31 0 3.25 2.7 1.28 6.61l3.99 3.11c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function OrbitAuthGate() {
  const {
    configured,
    missingEnv,
    authMode,
    setAuthMode,
    oauthError,
    clearOauthError,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    sendPasswordReset,
    updatePassword,
  } = useAuth();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const errorBanner = localError || oauthError;

  const switchMode = (next: typeof authMode) => {
    setLocalError(null);
    setInfoMsg(null);
    clearOauthError();
    setAuthMode(next);
  };

  const handleGoogle = async () => {
    setLocalError(null);
    setInfoMsg(null);
    setGoogleBusy(true);
    const { error } = await signInWithGoogle();
    if (error) {
      setLocalError(error);
      setGoogleBusy(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setInfoMsg(null);
    clearOauthError();

    if (authMode === "signin") {
      if (!email.trim() || !password) {
        setLocalError("Please enter both your email and password.");
        return;
      }
      setBusy(true);
      const { error } = await signInWithEmail(email, password);
      if (error) setLocalError(error);
      setBusy(false);
      return;
    }

    if (authMode === "signup") {
      if (!username.trim()) {
        setLocalError("Please enter a display name for your command profile.");
        return;
      }
      if (password.length < 6) {
        setLocalError("Password must be at least 6 characters long.");
        return;
      }
      setBusy(true);
      const { error, needsConfirmation } = await signUpWithEmail(username, email, password);
      if (error) {
        setLocalError(error);
      } else if (needsConfirmation) {
        setInfoMsg(
          `Verification link sent to ${email.trim()}. Confirm your email, then sign in to launch your ORBIT workspace.`,
        );
      }
      setBusy(false);
      return;
    }

    if (authMode === "forgot") {
      if (!email.trim()) {
        setLocalError("Enter the email address associated with your account.");
        return;
      }
      setBusy(true);
      const { error } = await sendPasswordReset(email);
      if (error) setLocalError(error);
      else setInfoMsg("If an account exists for that email, a password reset link is on its way.");
      setBusy(false);
      return;
    }

    if (authMode === "reset") {
      if (password.length < 6) {
        setLocalError("Your new password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setLocalError("Passwords do not match.");
        return;
      }
      setBusy(true);
      const { error } = await updatePassword(password);
      if (error) setLocalError(error);
      setBusy(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background text-foreground">
      <StarfieldCanvas enabled density={90} />

      {/* Top Brand Bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <button
          type="button"
          onClick={() => switchMode("welcome")}
          className="orbit-focus-glow rounded-xl"
        >
          <OrbitLogo />
        </button>
        <div className="flex items-center gap-2.5">
          {authMode !== "signin" && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => switchMode("signin")}
              className="text-muted-foreground hover:text-foreground"
            >
              Sign in
            </Button>
          )}
          {authMode !== "signup" && (
            <Button
              type="button"
              size="sm"
              onClick={() => switchMode("signup")}
              className="rounded-xl bg-primary text-xs font-semibold text-primary-foreground shadow-[0_0_22px_-6px_var(--primary)] hover:bg-primary/90"
            >
              Create account
            </Button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-5 pb-16 pt-4 sm:px-8 lg:grid-cols-[1.08fr_0.92fr]">
        {/* Left: Futuristic Hero Identity */}
        <section className="flex flex-col items-start">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/35 bg-primary/10 px-3.5 py-1 text-xs font-medium text-primary">
            <Sparkles className="size-3.5" />
            <span>Your Universe. Your Momentum.</span>
          </div>

          <h1 className="font-display text-4xl font-semibold leading-[1.06] tracking-tight text-foreground sm:text-6xl">
            Personal Productivity
            <br />
            <span className="orbit-text-gradient">Mission Control</span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Command your projects as orbiting planets, capture sparks inside the Idea Nebula,
            complete focused Pomodoro sprints, and track live analytics — securely synced to your
            own cloud workspace.
          </p>

          {/* Feature Pillars */}
          <div className="mt-8 grid w-full max-w-xl gap-3 sm:grid-cols-3">
            <div className="orbit-card rounded-xl p-3.5">
              <Orbit className="size-4 text-primary" />
              <p className="mt-2 font-display text-xs font-semibold text-foreground">
                Orbital Projects
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">Interactive 3D core &amp; planets</p>
            </div>
            <div className="orbit-card rounded-xl p-3.5">
              <Target className="size-4 text-accent" />
              <p className="mt-2 font-display text-xs font-semibold text-foreground">
                Live Missions
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">Cloud-synced tasks &amp; focus</p>
            </div>
            <div className="orbit-card rounded-xl p-3.5">
              <Lock className="size-4 text-blue-400" />
              <p className="mt-2 font-display text-xs font-semibold text-foreground">
                Private by RLS
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">Isolated per-user data</p>
            </div>
          </div>

          {/* Interactive 3D Sphere preview on large screens */}
          <div className="pointer-events-none relative mt-6 hidden h-44 w-full max-w-md lg:block">
            <OrbitSphere3D accentColor="#a855f7" secondaryColor="#22d3ee" animationsEnabled />
          </div>
        </section>

        {/* Right: Auth Card */}
        <section className="mx-auto w-full max-w-md">
          <div className="orbit-card relative overflow-hidden rounded-3xl p-6 shadow-2xl sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-primary/15 blur-3xl"
            />

            {!configured && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/12 p-3 text-xs text-amber-200">
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-400" />
                <div>
                  <p className="font-semibold">Supabase configuration required</p>
                  <p className="mt-0.5 text-amber-200/80">
                    Missing environment variable(s): {missingEnv.join(", ")}. See{" "}
                    <code className="rounded bg-black/30 px-1">.env.example</code>.
                  </p>
                </div>
              </div>
            )}

            <AnimatePresence mode="wait">
              {authMode === "welcome" ? (
                <motion.div
                  key="welcome"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="relative z-10 space-y-5"
                >
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-foreground">
                      Enter ORBIT
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Sign in or create an account to sync your projects, missions, ideas, and focus
                      sessions across every device.
                    </p>
                  </div>

                  {errorBanner && (
                    <div className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/12 p-3 text-xs text-rose-200">
                      <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-400" />
                      <span>{errorBanner}</span>
                    </div>
                  )}

                  {/* Prominent Continue with Google */}
                  <Button
                    type="button"
                    disabled={googleBusy || !configured}
                    onClick={handleGoogle}
                    className="h-12 w-full gap-3 rounded-xl border border-white/15 bg-white text-sm font-semibold text-slate-900 shadow-lg transition-all hover:bg-slate-100"
                  >
                    {googleBusy ? (
                      <Loader2 className="size-4 animate-spin text-slate-700" />
                    ) : (
                      <GoogleIcon className="size-[18px]" />
                    )}
                    <span>Continue with Google</span>
                  </Button>

                  <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                    <span className="h-px flex-1 bg-border" />
                    <span>or continue with email</span>
                    <span className="h-px flex-1 bg-border" />
                  </div>

                  <div className="grid gap-2.5">
                    <Button
                      type="button"
                      size="lg"
                      onClick={() => switchMode("signin")}
                      className="h-11 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-[0_0_24px_-6px_var(--primary)] hover:bg-primary/90"
                    >
                      Sign in with email
                    </Button>
                    <Button
                      type="button"
                      size="lg"
                      variant="outline"
                      onClick={() => switchMode("signup")}
                      className="h-11 w-full rounded-xl border-border bg-white/[0.03] text-sm font-medium text-foreground hover:bg-white/[0.07]"
                    >
                      Create a new account
                    </Button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key={authMode}
                  onSubmit={handleSubmit}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="relative z-10 space-y-4"
                >
                  <button
                    type="button"
                    onClick={() => switchMode("welcome")}
                    className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <ArrowLeft className="size-3.5" /> Back
                  </button>

                  <div>
                    <h2 className="font-display text-2xl font-semibold text-foreground">
                      {authMode === "signin"
                        ? "Sign in"
                        : authMode === "signup"
                          ? "Create account"
                          : authMode === "forgot"
                            ? "Reset password"
                            : "Set new password"}
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {authMode === "signin"
                        ? "Access your personal ORBIT command centre."
                        : authMode === "signup"
                          ? "Launch your private cloud workspace in seconds."
                          : authMode === "forgot"
                            ? "Enter your email and we will send a recovery link."
                            : "Choose a strong new password for your account."}
                    </p>
                  </div>

                  {errorBanner && (
                    <div className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/12 p-3 text-xs text-rose-200">
                      <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-400" />
                      <span>{errorBanner}</span>
                    </div>
                  )}

                  {infoMsg && (
                    <div className="flex items-start gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/12 p-3 text-xs text-emerald-200">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                      <span>{infoMsg}</span>
                    </div>
                  )}

                  {(authMode === "signin" || authMode === "signup") && (
                    <>
                      <Button
                        type="button"
                        disabled={googleBusy || !configured}
                        onClick={handleGoogle}
                        className="h-11 w-full gap-2.5 rounded-xl border border-white/15 bg-white text-xs font-semibold text-slate-900 hover:bg-slate-100"
                      >
                        {googleBusy ? (
                          <Loader2 className="size-4 animate-spin text-slate-700" />
                        ) : (
                          <GoogleIcon className="size-4" />
                        )}
                        <span>Continue with Google</span>
                      </Button>

                      <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                        <span className="h-px flex-1 bg-border" />
                        <span>or</span>
                        <span className="h-px flex-1 bg-border" />
                      </div>
                    </>
                  )}

                  {authMode === "signup" && (
                    <div className="space-y-1.5">
                      <Label htmlFor="auth-username">Display name</Label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="auth-username"
                          required
                          autoComplete="name"
                          placeholder="e.g. Alex Nova"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          className="bg-black/30 pl-9"
                        />
                      </div>
                    </div>
                  )}

                  {authMode !== "reset" && (
                    <div className="space-y-1.5">
                      <Label htmlFor="auth-email">Email address</Label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="auth-email"
                          type="email"
                          required
                          autoComplete="email"
                          placeholder="you@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="bg-black/30 pl-9"
                        />
                      </div>
                    </div>
                  )}

                  {(authMode === "signin" || authMode === "signup" || authMode === "reset") && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="auth-password">
                          {authMode === "reset" ? "New password" : "Password"}
                        </Label>
                        {authMode === "signin" && (
                          <button
                            type="button"
                            onClick={() => switchMode("forgot")}
                            className="text-[11px] font-medium text-accent hover:underline"
                          >
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <KeyRound className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="auth-password"
                          type="password"
                          required
                          autoComplete={authMode === "signin" ? "current-password" : "new-password"}
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="bg-black/30 pl-9"
                        />
                      </div>
                    </div>
                  )}

                  {authMode === "reset" && (
                    <div className="space-y-1.5">
                      <Label htmlFor="auth-confirm-password">Confirm new password</Label>
                      <div className="relative">
                        <KeyRound className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="auth-confirm-password"
                          type="password"
                          required
                          autoComplete="new-password"
                          placeholder="••••••••"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="bg-black/30 pl-9"
                        />
                      </div>
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={busy || !configured}
                    className="h-11 w-full gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-[0_0_24px_-6px_var(--primary)] hover:bg-primary/90"
                  >
                    {busy && <Loader2 className="size-4 animate-spin" />}
                    <span>
                      {authMode === "signin"
                        ? "Sign in"
                        : authMode === "signup"
                          ? "Create account"
                          : authMode === "forgot"
                            ? "Send reset link"
                            : "Update password"}
                    </span>
                  </Button>

                  <div className="pt-1 text-center text-xs text-muted-foreground">
                    {authMode === "signin" ? (
                      <>
                        New to ORBIT?{" "}
                        <button
                          type="button"
                          onClick={() => switchMode("signup")}
                          className="font-medium text-accent hover:underline"
                        >
                          Create an account
                        </button>
                      </>
                    ) : authMode === "signup" ? (
                      <>
                        Already have an account?{" "}
                        <button
                          type="button"
                          onClick={() => switchMode("signin")}
                          className="font-medium text-accent hover:underline"
                        >
                          Sign in
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => switchMode("signin")}
                        className="font-medium text-accent hover:underline"
                      >
                        Return to sign in
                      </button>
                    )}
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </section>
      </main>
    </div>
  );
}
