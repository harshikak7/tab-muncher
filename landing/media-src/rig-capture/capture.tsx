// Renders the app's MascotRig (read-only import) in a grid of poses and serialises each SVG,
// so the clip scenes can show the real rig without running React.
import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { useMotionValue } from "framer-motion";
import { MascotRig } from "../../../src/components/MascotRig";
import { byId, isMascotId, type Mascot } from "../../../src/mascots/data";

/** Mouth openings captured; scenes pick the nearest one each frame. */
const MOUTHS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const MOODS = ["plain", "happy", "worried", "happy-worried"] as const;
const WIDTH = 200;
/** Let the rig's own enter animations (blush fade, brow draw, eyelid ease) finish, before its first random blink (>= 2s). */
const SETTLE_MS = 1000;

const param = new URLSearchParams(location.search).get("m");
const m: Mascot = byId[isMascotId(param) ? param : "iguana"];

function Pose({ mouth, mood }: { mouth: number; mood: (typeof MOODS)[number] }) {
  const mv = useMotionValue(mouth);
  return (
    <div data-pose={`${mood}-${Math.round(mouth * 100)}`} style={{ display: "inline-block", margin: 8 }}>
      <MascotRig m={m} width={WIDTH} mouth={mv} sleepy={false} happy={mood.includes("happy")} worried={mood.includes("worried")} blinkTick={0} />
    </div>
  );
}

function App() {
  useEffect(() => {
    const t = setTimeout(() => {
      const poses: Record<string, string> = {};
      let sweat = "";
      for (const el of document.querySelectorAll<HTMLElement>("[data-pose]")) {
        const svg = el.querySelector("svg")!.cloneNode(true) as SVGSVGElement;
        // The sweat drop loops on its own timer in the app; lift it out so scenes can drive it.
        for (const p of svg.querySelectorAll("path")) {
          if (p.getAttribute("fill") !== "#9fe1ff") continue;
          const g = p.parentElement!;
          if (!sweat) {
            p.removeAttribute("style");
            sweat = g.outerHTML;
          }
          g.remove();
        }
        for (const img of svg.querySelectorAll("image")) img.setAttribute("href", "__ART__");
        svg.removeAttribute("width");
        svg.removeAttribute("height");
        poses[el.dataset.pose!] = svg.outerHTML;
      }
      const [bx, by, bw, bh] = m.bbox;
      (window as unknown as { __rig: unknown }).__rig = {
        id: m.id,
        mouths: MOUTHS,
        moods: MOODS,
        meta: {
          bbox: m.bbox,
          viewBox: `${bx} ${by} ${bw} ${bh}`,
          facing: m.facing,
          lipCx: m.lipCx,
          lipY: m.lipY,
          jaw: m.jaw,
          // same maths as MascotRig's sweat drop (r = biggest eye radius * 0.42)
          sweatR: Math.max(...m.eyes.map((e) => e.rx)) * 0.42,
        },
        sweat,
        poses,
      };
    }, SETTLE_MS);
    return () => clearTimeout(t);
  }, []);

  return (
    <div>
      {MOODS.map((mood) => (
        <div key={mood}>
          {MOUTHS.map((mouth) => (
            <Pose key={mouth} mouth={mouth} mood={mood} />
          ))}
        </div>
      ))}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
