
import AppShell from "@/components/layout/AppShell";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import HeroSection from "@/components/dashboard/HeroSection";
import MusicGrid from "@/components/dashboard/MusicGrid";
import MadeForYou from "@/components/dashboard/MadeForYou";
import FilterBar from "@/components/dashboard/FilterBar";
import StudioPanel from "@/components/studio/StudioPanel";
import BottomPlayer from "@/components/player/BottomPlayer";

export default function HomePage() {
  return (

    <AppShell
      sidebar={<Sidebar />}
      studio={<StudioPanel />}
      player={<BottomPlayer />}
    >
      <div className="dashboard-content">
        <Topbar />
        <HeroSection />
        <FilterBar />
        <MusicGrid />
        <MadeForYou />

        <h1>LYRIFLUX</h1>
        <p>Feel the Words in Motion.</p>
      </div>
    </AppShell>

  );
}
