import { MASCOTS, type MascotId } from "../../src/mascots/data";
import { THEMES, themeVars } from "../theme";

interface Props {
  pickId: MascotId;
  onPick: (id: MascotId) => void;
}

export function Pets({ pickId, onPick }: Props) {
  return (
    <section className="sec pets" id="pets" aria-labelledby="pets-title">
      <header className="shead">
        <span className="mono">01 / Specimens</span>
        <h2 id="pets-title">Meet the pets</h2>
        <span className="mono shead__aside">Pick one. The page follows.</span>
      </header>
      <div className="pets__grid" role="radiogroup" aria-labelledby="pets-title">
        {MASCOTS.map((m, i) => {
          const t = THEMES[m.id];
          const on = m.id === pickId;
          return (
            <button
              key={m.id}
              role="radio"
              aria-checked={on}
              className={`spec ${on ? "is-on" : ""}`}
              style={themeVars(m.id)}
              onClick={() => onPick(m.id)}
            >
              <span className="spec__row mono">
                <span>PET-0{i + 1}</span>
                <span>{on ? "● Selected" : t.species}</span>
              </span>
              <span className="spec__fig">
                <img src={m.src} alt={`${m.label} the ${t.species.toLowerCase()}`} loading="lazy" />
              </span>
              <span className="spec__name">{m.label}</span>
              <span className="spec__row mono">
                <span>Mood</span>
                <span>{t.mood}</span>
              </span>
              <span className="spec__line">{t.line}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
