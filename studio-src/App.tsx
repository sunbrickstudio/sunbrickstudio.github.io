import { Navbar } from "./components/Navbar";
import { StudioHero } from "./components/StudioHero";
import { KingoShowcase } from "./components/KingoShowcase";
import { StudioAndContact } from "./components/StudioAndContact";

export function App() {
  return (
    <div className="studio-root" id="top">
      <Navbar />
      <main>
        <StudioHero />
        <KingoShowcase />
        <StudioAndContact />
      </main>
    </div>
  );
}
