import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { toast } from "sonner";
import { getOrbitSupabase, getSupabaseConfig } from "@/services/supabaseClient";

export type AuthMode = "welcome" | "signin" | "signup" | "forgot" | "reset";

interface AuthContextValue {
  configured: boolean;
  missingEnv: string[];
  loading: boolean;
  session: Session | null;
  user: User | null;
  authMode: AuthMode;
  setAuthMode: (mode: AuthMode) => void;
  oauthError: string | null;
  clearOauthError: () => void;
  signInWithGoogle: () => Promise<{ error: string | null }>;
  signInWithEmail: (email: string, password: string) => Promise<{ error: string | null }>;
  signUpWithEmail: (username: string, email: string, password: string) => Promise<{ error: string | null; needsConfirmation: boolean }>;
  sendPasswordReset: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function friendlyAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("provider is not enabled") || lower.includes("unsupported provider")) return "Google sign-in is not yet enabled in Supabase. Enable Google under Authentication → Providers in your Supabase Dashboard.";
  if (lower.includes("invalid login credentials")) return "Incorrect email or password. Please try again.";
  if (lower.includes("email not confirmed")) return "Please verify your email address from the link we sent before signing in.";
  if (lower.includes("user already registered")) return "An account with this email already exists. Try signing in instead.";
  if (lower.includes("access_denied") || lower.includes("cancelled")) return "Google sign-in was cancelled. You can try again whenever you're ready.";
  return message;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const config = getSupabaseConfig();
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>("welcome");
  const [oauthError, setOauthError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const params = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const urlError = params.get("error_description") || params.get("error") || hashParams.get("error_description") || hashParams.get("error");
    if (urlError) {
      setOauthError(friendlyAuthError(decodeURIComponent(urlError.replace(/\+/g, " "))));
      setAuthMode("signin");
      const cleanUrl = window.location.pathname + (window.location.hash.startsWith("#/") ? window.location.hash : "");
      window.history.replaceState(null, "", cleanUrl);
    }
    if (params.get("mode") === "reset" || hashParams.get("type") === "recovery") setAuthMode("reset");

    const client = getOrbitSupabase();
    if (!client) { setLoading(false); return undefined; }

    let active = true;
    client.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setOauthError(friendlyAuthError(error.message));
      setSession(data.session ?? null);
      setUser(data.session?.user ?? null);
      setLoading(false);
    }).catch(() => { if (active) setLoading(false); });

    const { data: sub } = client.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;
      setSession(nextSession ?? null);
      setUser(nextSession?.user ?? null);
      if (event === "PASSWORD_RECOVERY") setAuthMode("reset");
      else if (event === "SIGNED_IN") {
        setOauthError(null);
        if (window.location.search.includes("code=")) window.history.replaceState(null, "", window.location.pathname + "#overview");
      } else if (event === "SIGNED_OUT") setAuthMode("welcome");
      setLoading(false);
    });

    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const client = getOrbitSupabase();
    if (!client) return { error: "Supabase environment variables are missing." };
    setOauthError(null);
    const { error } = await client.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/`, queryParams: { access_type: "offline", prompt: "select_account" } } });
    if (error) { const msg = friendlyAuthError(error.message); setOauthError(msg); return { error: msg }; }
    return { error: null };
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    const client = getOrbitSupabase();
    if (!client) return { error: "Supabase environment variables are missing." };
    setOauthError(null);
    const { error } = await client.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { error: friendlyAuthError(error.message) };
    toast.success("Welcome back to ORBIT");
    return { error: null };
  }, []);

  const signUpWithEmail = useCallback(async (username: string, email: string, password: string) => {
    const client = getOrbitSupabase();
    if (!client) return { error: "Supabase environment variables are missing.", needsConfirmation: false };
    setOauthError(null);
    const { data, error } = await client.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: `${window.location.origin}/`, data: { display_name: username.trim(), full_name: username.trim() } } });
    if (error) return { error: friendlyAuthError(error.message), needsConfirmation: false };
    const needsConfirmation = !data.session;
    if (needsConfirmation) toast.message("Verification link sent", { description: "Check your inbox to confirm your email and launch ORBIT." });
    else toast.success("Account created", { description: "Initializing your orbital workspace..." });
    return { error: null, needsConfirmation };
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    const client = getOrbitSupabase();
    if (!client) return { error: "Supabase environment variables are missing." };
    const { error } = await client.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/?mode=reset` });
    if (error) return { error: friendlyAuthError(error.message) };
    toast.success("Password reset link sent", { description: "Check your email inbox to set a new password." });
    return { error: null };
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const client = getOrbitSupabase();
    if (!client) return { error: "Supabase environment variables are missing." };
    const { error } = await client.auth.updateUser({ password });
    if (error) return { error: friendlyAuthError(error.message) };
    toast.success("Password updated", { description: "Your ORBIT account is secured." });
    if (typeof window !== "undefined") window.history.replaceState(null, "", window.location.pathname + "#overview");
    setAuthMode("welcome");
    return { error: null };
  }, []);

  const signOut = useCallback(async () => {
    const client = getOrbitSupabase();
    if (!client) return;
    const { error } = await client.auth.signOut();
    if (error) { toast.error("Failed to sign out", { description: error.message }); return; }
    toast.success("Signed out safely");
  }, []);

  const clearOauthError = useCallback(() => setOauthError(null), []);

  return (
    <AuthContext.Provider value={{ configured: config.configured, missingEnv: config.missing, loading, session, user, authMode, setAuthMode, oauthError, clearOauthError, signInWithGoogle, signInWithEmail, signUpWithEmail, sendPasswordReset, updatePassword, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
