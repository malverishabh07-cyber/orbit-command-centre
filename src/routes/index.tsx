import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence } from "framer-motion";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { OrbitProvider } from "@/context/OrbitContext";
import { OrbitApp } from "@/components/OrbitApp";
import { OrbitAuthGate } from "@/components/auth/OrbitAuthGate";
import { OrbitalLoader } from "@/components/ui/OrbitalLoader";

export const Route = createFileRoute("/")({
  component: OrbitRootEntry,
});

function OrbitRootEntry() {
  return (
    <AuthProvider>
      <OrbitAuthRouter />
    </AuthProvider>
  );
}

function OrbitAuthRouter() {
  const { loading, user, authMode } = useAuth();

  if (loading) {
    return (
      <AnimatePresence>
        <OrbitalLoader />
      </AnimatePresence>
    );
  }

  if (!user || authMode === "reset") {
    return <OrbitAuthGate />;
  }

  return (
    <OrbitProvider key={user.id}>
      <OrbitApp />
    </OrbitProvider>
  );
}
