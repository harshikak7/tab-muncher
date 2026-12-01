import { useState } from "react";
import { byId, type MascotId } from "../src/mascots/data";
import { LINKS } from "./release";
import { themeVars } from "./theme";
import { Hero } from "./sections/Hero";
import { Pets } from "./sections/Pets";
import { Steps } from "./sections/Steps";
import { Moments } from "./sections/Moments";
import { Faq } from "./sections/Faq";
import { Banner } from "./sections/Banner";
import { Nav } from "./sections/Nav";

export function Landing() {
  const [pickId, setPickId] = useState<MascotId>("iguana");
  const mascot = byId[pickId];

  return (
    <div className="page" style={themeVars(pickId)}>
      <Nav mascot={mascot} />

      <main>
        <Hero mascot={mascot} onPick={setPickId} />
        <Pets pickId={pickId} onPick={setPickId} />
        <Steps />
        <Moments mascot={mascot} />
        <Faq />
        <Banner mascot={mascot} />
      </main>

      <footer className="footer">
        <a href={LINKS.repo}>Source on GitHub</a>
        <p>Runs on your computer. The extension never sends URLs or page titles.</p>
      </footer>
    </div>
  );
}
