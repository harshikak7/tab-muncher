// "What your pet does": three tiny scenes using the real mascot rig, each started when it scrolls
// into view. With reduced motion they render as still poses.
import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue } from "framer-motion";
import { MascotRig } from "../../src/components/MascotRig";
import type { Mascot } from "../../src/mascots/data";
import { geom } from "../../src/engine/util";

const W = 132;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function useSeen<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A tab slides up to the mouth and gets chomped, on a loop. */
function Eats({ m }: { m: Mascot }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  const mouth = useMotionValue(0);
  const tx = useMotionValue(0);
  const ts = useMotionValue(1);
  const to = useMotionValue(0);
  const [happy, setHappy] = useState(false);
  const g = geom(m, W);
  const from = m.facing === "left" ? -90 : 90;

  useEffect(() => {
    if (!seen || reduced()) return;
    let live = true;
    (async () => {
      while (live) {
        tx.set(from);
        ts.set(1);
        await animate(to, 1, { duration: 0.2 });
        animate(mouth, 0.5, { duration: 0.2 });
        await animate(tx, 0, { duration: 0.5, ease: [0.3, 0, 0.2, 1] });
        if (!live) break;
        animate(ts, 0.1, { duration: 0.18 });
        animate(to, 0, { duration: 0.18 });
        await animate(mouth, 1, { duration: 0.1 });
        for (const a of [0, 0.55, 0, 0.4, 0]) await animate(mouth, a, { duration: 0.08 });
        setHappy(true);
        await wait(900);
        setHappy(false);
        await wait(700);
      }
    })();
    return () => {
      live = false;
    };
  }, [seen, from, mouth, tx, ts, to]);

  return (
    <div className="moment__scene" ref={ref}>
      <div className="moment__pet" role="img" aria-label={`${m.label} eating a closed tab`} style={{ width: W, height: g.H }}>
        <MascotRig m={m} width={W} mouth={mouth} sleepy={false} happy={happy} worried={false} blinkTick={0} />
      </div>
      <motion.span
        className="mini-tab"
        aria-hidden
        style={{ left: `calc(50% - ${W / 2}px + ${g.mouth.x}px - 11px)`, bottom: g.H - g.mouth.y - 9, x: tx, scale: ts, opacity: to }}
      >
        ×
      </motion.span>
    </div>
  );
}

/** Tabs pile up to 8 and the pet starts sweating. */
function Sweats({ m }: { m: Mascot }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  const mouth = useMotionValue(0);
  const [n, setN] = useState(() => (reduced() ? 8 : 3));
  const g = geom(m, W);

  useEffect(() => {
    if (!seen || reduced()) return;
    let live = true;
    (async () => {
      while (live) {
        for (let i = 3; i <= 8 && live; i++) {
          setN(i);
          await wait(420);
        }
        await wait(2200);
        if (live) setN(3);
        await wait(900);
      }
    })();
    return () => {
      live = false;
    };
  }, [seen]);

  return (
    <div className="moment__scene" ref={ref}>
      <div className="mini-strip" aria-hidden>
        {Array.from({ length: n }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <div className="moment__pet" role="img" aria-label={`${m.label} sweating with too many tabs open`} style={{ width: W, height: g.H }}>
        <MascotRig m={m} width={W} mouth={mouth} sleepy={false} happy={false} worried={n >= 8} blinkTick={0} />
      </div>
    </div>
  );
}

/** Idle: eyes droop and a few z's float up. */
function Naps({ m }: { m: Mascot }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  const mouth = useMotionValue(0);
  const g = geom(m, W);
  return (
    <div className={`moment__scene ${seen ? "is-seen" : ""}`} ref={ref}>
      <span className="zzz" aria-hidden>
        <i>z</i>
        <i>z</i>
        <i>z</i>
      </span>
      <div className="moment__pet moment__pet--breathe" role="img" aria-label={`${m.label} napping`} style={{ width: W, height: g.H }}>
        <MascotRig m={m} width={W} mouth={mouth} sleepy happy={false} worried={false} blinkTick={0} />
      </div>
    </div>
  );
}

export function Moments({ mascot }: { mascot: Mascot }) {
  const items = [
    { scene: <Eats m={mascot} />, label: "Eats closed tabs" },
    { scene: <Sweats m={mascot} />, label: "Sweats at 8+ tabs" },
    { scene: <Naps m={mascot} />, label: "Naps when idle" },
  ];
  return (
    <section className="sec moments" id="behavior" aria-labelledby="moments-title">
      <header className="shead">
        <span className="mono">03 / Behaviour</span>
        <h2 id="moments-title">What your pet does</h2>
      </header>
      <ul className="moments__row">
        {items.map((it, i) => (
          <li className="moment" key={it.label}>
            {it.scene}
            <p>
              <span className="mono">0{i + 1}</span> {it.label}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
