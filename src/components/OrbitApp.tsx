import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useOrbit } from "@/context/OrbitContext";
import { StarfieldCanvas } from "@/components/ui/StarfieldCanvas";
import { OrbitalLoader } from "@/components/ui/OrbitalLoader";
import { SidebarDock } from "@/components/layout/SidebarDock";
import { TopHeader } from "@/components/layout/TopHeader";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { ProjectFormModal } from "@/components/universe/ProjectFormModal";
import { MissionFormModal } from "@/components/missions/MissionFormModal";
import { IdeaFormModal } from "@/components/ideas/IdeaFormModal";
import { OverviewPage } from "@/pages/OverviewPage";
import { UniversePage } from "@/pages/UniversePage";
import { MissionsPage } from "@/pages/MissionsPage";
import { IdeaNebulaPage } from "@/pages/IdeaNebulaPage";
import { FocusPage } from "@/pages/FocusPage";
import { AnalyticsPage } from "@/pages/AnalyticsPage";
import { SettingsPage } from "@/pages/SettingsPage";

export function OrbitApp() {
  const { hydrated, data, route, quickModal, closeModal } = useOrbit();
  const [bootDone, setBootDone] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setBootDone(true), 550);
    return () => window.clearTimeout(t);
  }, []);

  const booting = !hydrated || !bootDone;
  const collapsed = data.settings.sidebarCollapsed;

  const renderPage = () => {
    switch (route) {
      case "overview": return <OverviewPage />;
      case "universe": return <UniversePage />;
      case "missions": return <MissionsPage />;
      case "ideas": return <IdeaNebulaPage />;
      case "focus": return <FocusPage />;
      case "analytics": return <AnalyticsPage />;
      case "settings": return <SettingsPage />;
    }
  };

  return (
    <div className="relative min-h-screen w-full text-foreground">
      <AnimatePresence>{booting && <OrbitalLoader />}</AnimatePresence>
      {hydrated && (
        <>
          <StarfieldCanvas enabled={data.settings.animationsEnabled} density={95} />
          <SidebarDock />
          <main
            className={`relative z-10 min-h-screen px-4 pb-28 pt-5 transition-[padding] duration-300 ease-out sm:px-6 lg:pb-10 lg:pr-8 lg:pt-6 ${
              collapsed ? "lg:pl-[108px]" : "lg:pl-[264px]"
            }`}
          >
            <div className="mx-auto max-w-[1440px]">
              <TopHeader />
              <AnimatePresence mode="wait">
                <motion.div
                  key={route}
                  initial={data.settings.animationsEnabled ? { opacity: 0, y: 10 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  exit={data.settings.animationsEnabled ? { opacity: 0, y: -6 } : { opacity: 1 }}
                  transition={{ duration: data.settings.animationsEnabled ? 0.22 : 0, ease: [0.22, 1, 0.36, 1] }}
                >
                  {renderPage()}
                </motion.div>
              </AnimatePresence>
            </div>
          </main>
          <CommandPalette />
          <ProjectFormModal open={quickModal.type === "project"} onClose={closeModal} editingProject={quickModal.project ?? null} />
          <MissionFormModal open={quickModal.type === "mission"} onClose={closeModal} editingMission={quickModal.mission ?? null} defaultProjectId={quickModal.projectId ?? null} />
          <IdeaFormModal open={quickModal.type === "idea"} onClose={closeModal} editingIdea={quickModal.idea ?? null} />
        </>
      )}
    </div>
  );
}
