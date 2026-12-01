// "Get it in 4 steps": a native scroll-snap carousel. The centred card is active; only it may play
// its clip, and the active card only changes once scrolling settles.
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { byId, type MascotId } from "../../src/mascots/data";
import { EXTENSION_FOLDER, LINKS } from "../release";
import { StepClip } from "../StepClip";
import { themeVars } from "../theme";

const REDUCED_MQ = "(prefers-reduced-motion: reduce)";

function useReducedMotion() {
  const [on, setOn] = useState(() => window.matchMedia(REDUCED_MQ).matches);
  useEffect(() => {
    const mq = window.matchMedia(REDUCED_MQ);
    const f = () => setOn(mq.matches);
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);
  return on;
}

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      className="pill pill--ink"
      onClick={() =>
        navigator.clipboard?.writeText(text).then(
          () => {
            setDone(true);
            setTimeout(() => setDone(false), 1500);
          },
          () => {},
        )
      }
    >
      {done ? "Copied ✓" : `Copy ${text}`}
    </button>
  );
}

interface Step {
  title: string;
  line: string;
  /** What the clip shows, for screen readers. */
  clip: string;
  check: ReactNode[];
  mascot: MascotId;
  cta: ReactNode;
  note?: ReactNode;
}

const STEPS: Step[] = [
  {
    title: "Install the app",
    line: "Run the installer, then pick your pet.",
    clip: "Clip: download the Windows installer from GitHub Releases, click More info and Run anyway, then pick Iggy in the mascot picker.",
    check: ["Download and run the .exe", "Finish the installer", "Pick a mascot on first launch"],
    mascot: "iguana",
    cta: (
      <>
        <a className="pill pill--ink" href={LINKS.exe}>
          ⬇ App .exe
        </a>
        <span className="step__alt">
          <a href={LINKS.msi}>.msi</a> · <a href={LINKS.releases}>GitHub Releases</a>
        </span>
      </>
    ),
    note: (
      <>
        Windows says “unknown publisher”? Click <b>More info</b>, then <b>Run anyway</b>.
      </>
    ),
  },
  {
    title: "Get the extension",
    line: "Download the zip and unzip it.",
    clip: "Clip: download tab-muncher-extension.zip, right-click it and choose Extract All to get the tab-muncher-extension folder.",
    check: [
      "Download the .zip",
      <>
        Extract it to <code>{EXTENSION_FOLDER}/</code>
      </>,
      "Keep that folder somewhere permanent",
    ],
    mascot: "baby-dragon",
    cta: (
      <a className="pill pill--ink" href={LINKS.extension}>
        ⬇ Extension .zip
      </a>
    ),
  },
  {
    title: "Load it in Chrome",
    line: "Three clicks on Chrome’s extensions page.",
    clip: "Clip: on chrome://extensions turn on Developer mode, click Load unpacked and select the tab-muncher-extension folder.",
    check: [
      <>
        Open <code>chrome://extensions</code>
      </>,
      <>
        Turn on <b>Developer mode</b>
      </>,
      <>
        <b>Load unpacked</b> → pick the folder
      </>,
    ],
    mascot: "narwhal",
    cta: <CopyButton text="chrome://extensions" />,
  },
  {
    title: "Feed your tabs",
    line: "Close a tab and watch it chomp.",
    clip: "Clip: close a tab in Chrome and Iggy hops over and eats it while the tabs eaten counter goes up.",
    check: ["Open a few tabs in Chrome", "Close one. Chomp!", "Right-click your pet to switch"],
    mascot: "salamander",
    cta: (
      <a className="pill pill--ghost" href="#top">
        ↑ Try it above
      </a>
    ),
  },
];

export function Steps() {
  const still = useReducedMotion();
  const [active, setActive] = useState(0);
  const [reading, setReading] = useState<boolean[]>(() => STEPS.map(() => false));
  const [inView, setInView] = useState(false);
  const secRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const settleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const el = secRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /** The card whose centre is nearest the rail's centre. */
  const settle = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const mid = rail.scrollLeft + rail.clientWidth / 2;
    let best = 0;
    let bestD = Infinity;
    cards.current.forEach((c, i) => {
      if (!c) return;
      const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
      if (d < bestD) [best, bestD] = [i, d];
    });
    setActive(best);
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const onScroll = () => {
      clearTimeout(settleTimer.current);
      settleTimer.current = setTimeout(settle, 140);
    };
    const onEnd = () => {
      clearTimeout(settleTimer.current);
      settle();
    };
    rail.addEventListener("scroll", onScroll, { passive: true });
    rail.addEventListener("scrollend", onEnd);
    window.addEventListener("resize", onScroll);
    return () => {
      rail.removeEventListener("scroll", onScroll);
      rail.removeEventListener("scrollend", onEnd);
      window.removeEventListener("resize", onScroll);
      clearTimeout(settleTimer.current);
    };
  }, [settle]);

  const go = (i: number) => {
    const n = Math.max(0, Math.min(STEPS.length - 1, i));
    const rail = railRef.current;
    const card = cards.current[n];
    if (!rail || !card) return;
    rail.scrollTo({ left: card.offsetLeft - (rail.clientWidth - card.offsetWidth) / 2, behavior: still ? "auto" : "smooth" });
    // Arrows/dots/keys know the destination already; the scroll settle just confirms it.
    setActive(n);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    go(active + (e.key === "ArrowRight" ? 1 : -1));
  };

  const onCardClick = (i: number) => (e: MouseEvent) => {
    if (i !== active && !(e.target as Element).closest("a, button")) go(i);
  };

  return (
    <section className="sec steps" id="steps" ref={secRef} aria-labelledby="get-title">
      <header className="shead">
        <span className="mono">02 / Install</span>
        <h2 id="get-title">Get it in 4 steps</h2>
        <div className="arrows">
          <button className="arrow" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous step">
            ←
          </button>
          <button className="arrow" onClick={() => go(active + 1)} disabled={active === STEPS.length - 1} aria-label="Next step">
            →
          </button>
        </div>
      </header>

      <div className="rail" ref={railRef} tabIndex={0} role="region" aria-roledescription="carousel" aria-label="Install steps" onKeyDown={onKeyDown}>
        {STEPS.map((s, i) => {
          const on = i === active;
          const read = reading[i];
          const m = byId[s.mascot];
          return (
            <article
              key={s.title}
              ref={(el) => void (cards.current[i] = el)}
              className={`step ${on ? "is-on" : ""}`}
              style={themeVars(s.mascot)}
              aria-roledescription="slide"
              aria-label={`Step ${i + 1} of ${STEPS.length}`}
              onClick={onCardClick(i)}
            >
              <div className="step__head">
                <span className="step__n" aria-hidden>
                  {i + 1}
                </span>
                <h3>{s.title}</h3>
              </div>
              <div className="step__media">
                {read ? (
                  <ol className="step__list">
                    {s.check.map((c, j) => (
                      <li key={j}>{c}</li>
                    ))}
                  </ol>
                ) : (
                  <StepClip step={i + 1} active={on} playing={on && inView} still={still} art={m.src} alt={`${m.label} the ${m.full.toLowerCase()}`} label={s.clip} />
                )}
              </div>
              <div className="step__bar">
                <p className="step__line">{s.line}</p>
                <button
                  className="step__toggle"
                  aria-pressed={read}
                  onClick={() => setReading((cur) => cur.map((v, j) => (j === i ? !v : v)))}
                >
                  <span aria-hidden>{read ? "✓ " : ""}</span>Read steps
                </button>
              </div>
              <div className="step__cta">{s.cta}</div>
              {s.note && <p className="step__note">{s.note}</p>}
            </article>
          );
        })}
      </div>

      <div className="dots" role="group" aria-label="Choose step">
        {STEPS.map((s, i) => (
          <button key={s.title} aria-label={`Step ${i + 1}: ${s.title}`} aria-current={i === active ? "step" : undefined} onClick={() => go(i)}>
            <i />
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        Step {active + 1} of {STEPS.length}: {STEPS[active].title}
      </p>
    </section>
  );
}
