import { motion } from "framer-motion";

export function OrbitalLoader() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background"
    >
      <div className="relative grid size-28 place-items-center">
        <span className="absolute inset-0 rounded-full border border-primary/25" />
        <span
          className="absolute inset-0 rounded-full border-t-2 border-primary"
          style={{ animation: "orbit-spin 1.8s linear infinite" }}
        />
        <span
          className="absolute inset-3 rounded-full border-b-2 border-accent/80"
          style={{ animation: "orbit-spin-reverse 2.4s linear infinite" }}
        />
        <div className="size-4 rounded-full bg-primary shadow-[0_0_24px_var(--primary)]" />
      </div>
      <p className="mt-6 font-display text-lg font-semibold tracking-[0.28em] text-foreground">
        ORBIT
      </p>
      <p className="mt-1.5 text-xs text-muted-foreground">Synchronizing orbital telemetry</p>
    </motion.div>
  );
}
