import { MASCOTS, type Mascot, type MascotId } from "../../src/mascots/data";
import { Preview } from "../Preview";

interface Props {
  mascot: Mascot;
  onPick: (id: MascotId) => void;
}

export function Hero({ mascot, onPick }: Props) {
  const next = MASCOTS[(MASCOTS.findIndex((m) => m.id === mascot.id) + 1) % MASCOTS.length];
  return (
    <section className="hero" id="top">
      <p className="hero__tag">A desktop pet for Chrome, on Windows</p>
      <h1 className="hero__title">
        <span>Close a tab.</span>{" "}
        <span>
          Feed your{" "}
          <button className="inpet" onClick={() => onPick(next.id)} aria-label={`${mascot.label} the ${mascot.full}. Switch to ${next.label}`}>
            <img key={mascot.id} src={mascot.src} alt={`${mascot.label} the ${mascot.full.toLowerCase()}`} />
          </button>{" "}
          pet.
        </span>
      </h1>
      <a className="pill pill--strong pill--lg" href="#steps">
        Get Tab Muncher <span aria-hidden>↓</span>
      </a>
      <p className="hero__sub">Free and open source</p>
      <div className="hero__stage">
        <Preview mascot={mascot} onPick={onPick} />
      </div>
    </section>
  );
}
