// Step 1 timeline: chains the named durations from shared/timing.js ("step-1") into beat times,
// then builds every animation from those beats. Retime in timing.js, not here.
(() => {
  const D = TIMING["step-1"];
  const { MOVE, LEAD, POP } = D;

  /* ---------- beats (seconds), in story order */
  const B = {};
  B.exeArrive = D.startHold + MOVE;
  B.exeClick = B.exeArrive + LEAD;
  B.dlIn = B.exeClick + 0.1;
  B.dlFull = B.dlIn + POP + D.dlFill;
  B.openArrive = B.dlFull + D.dlHold;
  B.openClick = B.openArrive + LEAD;
  B.promptIn = B.openClick + 0.1;
  B.moreArrive = B.promptIn + 0.1 + MOVE; // cursor sets off as the prompt pops
  B.moreClick = B.moreArrive + LEAD;
  B.reveal = B.moreClick + 0.1; // details + Run anyway + label appear
  B.runArrive = B.reveal + POP + D.moreInfoHold;
  B.runClick = B.runArrive + D.runHold;
  B.promptOut = B.runClick + 0.15;
  B.pickerIn = B.promptOut + 0.05;
  B.pickerShown = B.pickerIn + 0.3;
  B.iggyArrive = B.pickerShown + D.salHold + MOVE;
  B.iggyTap = B.iggyArrive + D.hover;
  B.end = B.iggyTap + D.iggyHold + D.endHold; // fade-out starts
  B.browserBack = B.end + D.fadeOut * 0.6;
  const T = Math.ceil((B.browserBack + D.fadeIn) * 24) / 24; // whole frames at 24fps
  window.STEP1_BEATS = { ...B, T }; // handy in the console

  const k = Keys(T);
  const stage = document.querySelector(".stage");
  document.querySelector('meta[name="poster"]').content = String(B.runArrive + D.runHold * 0.55);

  /* ---------- click targets (stage px, measured from the layout) */
  const P = {
    start: [600, 400],
    exe: [270, 209],
    open: [638, 112],
    more: [146, 184],
    run: [410, 335],
    iggy: [360, 196],
  };

  /* ---------- browser + download */
  k(".browser", [
    [B.promptOut, { opacity: 1 }],
    [B.promptOut + 0.2, { opacity: 0 }],
    [B.browserBack, { opacity: 0 }],
    [B.browserBack + D.fadeIn, { opacity: 1 }],
  ]);
  const plain = { backgroundColor: "#ffffff", borderColor: "rgba(28,26,46,0.16)" };
  const hot = { backgroundColor: "#eef3da", borderColor: "#3aa469" };
  k(".row--exe", [
    [B.exeArrive - 0.1, plain],
    [B.exeArrive, hot],
    [B.exeClick + 0.35, hot],
    [B.exeClick + 0.5, plain],
  ]);
  k.show(".dl", B.dlIn, B.pickerIn, POP, { translate: "0 -8px" }, { translate: "0 0" });
  k(".dl__bar i", [
    [B.dlIn + POP, { width: "0%" }],
    [B.dlFull, { width: "100%" }],
    [B.pickerIn + 0.3, { width: "100%" }],
    [B.pickerIn + 0.31, { width: "0%" }],
  ]);
  k(".dl__open", [
    [B.dlFull - 0.05, { opacity: 0 }],
    [B.dlFull + 0.05, { opacity: 1 }],
    [B.pickerIn + 0.3, { opacity: 1 }],
    [B.pickerIn + 0.31, { opacity: 0 }],
  ]);

  /* ---------- unknown publisher prompt */
  k.show(".scrim", B.promptIn, B.promptOut, POP);
  k.show(".smart", B.promptIn, B.promptOut, POP, { scale: "0.97" }, { scale: "1" });
  const noGlow = { backgroundColor: "rgba(255,255,255,0)", boxShadow: "0 0 0 0 rgba(255,255,255,0)" };
  const glow = { backgroundColor: "rgba(255,255,255,0.18)", boxShadow: "0 0 0 3px rgba(255,255,255,0.55)" };
  k(".more", [
    [B.moreArrive - 0.15, noGlow],
    [B.moreArrive, glow],
    [B.moreClick + 0.3, glow],
    [B.moreClick + 0.45, noGlow],
  ]);
  k.show(".details", B.reveal, B.promptOut, POP, { translate: "0 6px" }, { translate: "0 0" });
  const runIdle = { opacity: 1, backgroundColor: "rgba(255,255,255,0)", color: "#ffffff", boxShadow: "0 0 0 0 rgba(255,255,255,0)" };
  const runGlow = { ...runIdle, boxShadow: "0 0 0 6px rgba(255,255,255,0.3)" };
  const runPressed = { ...runGlow, backgroundColor: "#ffffff", color: "#1f5f9e" };
  k(".btn--run", [
    [B.reveal, { ...runIdle, opacity: 0 }],
    [B.reveal + POP, runIdle],
    [B.runArrive - 0.1, runIdle],
    [B.runArrive + 0.1, runGlow],
    [B.runClick, runGlow],
    [B.runClick + 0.06, runPressed],
    [B.promptOut + 0.2, runPressed],
    [B.promptOut + 0.21, { ...runIdle, opacity: 0 }],
  ]);
  k.show(".caption--big", B.reveal, B.runClick + 0.05, POP, { translate: "-50% 8px" }, { translate: "-50% 0" });

  /* ---------- first-launch picker */
  k.show(".welcome", B.pickerIn, B.end, D.fadeOut, { translate: "0 calc(-50% + 12px)", scale: "0.94" }, { translate: "0 -50%", scale: "1" });
  const tileOff = { backgroundColor: "#f6f3ee", boxShadow: "inset 0 0 0 0 rgba(0,0,0,0)" };
  // color-mix(in srgb, accent 14%, white), as in App.css, precomputed for the animation
  const tint14 = (hex) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.14 + 255 * 0.86).toString(16).padStart(2, "0")).join("");
  const tileOn = (a) => ({ backgroundColor: tint14(a), boxShadow: `inset 0 0 0 2px ${a}` });
  k(".tile--sal", [
    [B.iggyTap - 0.01, tileOn("#e66620")],
    [B.iggyTap, tileOff],
  ]);
  k(".tile--iggy", [
    [B.iggyArrive - 0.01, { ...tileOff, translate: "0 0" }],
    [B.iggyArrive + 0.08, { ...tileOff, translate: "0 -2px" }], // .welcome__tile:hover lift
    [B.iggyTap - 0.01, { ...tileOff, translate: "0 -2px" }],
    [B.iggyTap, { ...tileOn("#3aa469"), translate: "0 -2px" }],
  ]);

  /* real rig poses for Sal and Iggy (happy = selected, mouth 0.35 while hovered, as in Welcome.tsx) */
  const W = 64;
  const tiles = {};
  for (const el of document.querySelectorAll(".tile__rig")) {
    const id = el.dataset.rig;
    const rig = window.RIG[id];
    const [, , bw, bh] = rig.meta.bbox;
    el.style.height = `${(W * bh) / bw}px`;
    const poses = {};
    for (const key of ["plain-0", "plain-40", "happy-0", "happy-40"]) {
      const svg = rig.poses[key]
        .replaceAll("__ART__", `../assets/${id}.webp`)
        .replace(/id="([^"]+)"/g, `id="${id}-${key}-$1"`)
        .replace(/url\(#([^)]+)\)/g, `url(#${id}-${key}-$1)`);
      el.insertAdjacentHTML("beforeend", svg);
      const node = el.lastElementChild;
      node.setAttribute("width", W);
      node.setAttribute("height", (W * bh) / bw);
      poses[key] = node;
    }
    tiles[id] = poses;
  }
  const show = (id, key) => {
    for (const [k2, node] of Object.entries(tiles[id])) node.classList.toggle("is-on", k2 === key);
  };
  window.__onFrame((t) => {
    show("salamander", t < B.iggyTap ? "happy-0" : "plain-0");
    show("iguana", t < B.iggyArrive ? "plain-0" : t < B.iggyTap ? "plain-40" : "happy-40");
  });

  /* ---------- cursor + rings */
  const at = (t, p, click) => [t, p[0], p[1], click];
  k.cursor(document.querySelector(".cursor"), [
    at(0, P.start),
    at(D.startHold, P.start),
    at(B.exeArrive, P.exe),
    at(B.exeClick, P.exe, true),
    at(B.openArrive - MOVE, P.exe),
    at(B.openArrive, P.open),
    at(B.openClick, P.open, true),
    at(B.promptIn + 0.1, P.open),
    at(B.moreArrive, P.more),
    at(B.moreClick, P.more, true),
    at(B.runArrive - MOVE, P.more),
    at(B.runArrive, P.run),
    at(B.runClick, P.run, true),
    at(B.pickerShown + D.salHold, P.run),
    at(B.iggyArrive, P.iggy),
    at(B.iggyTap, P.iggy, true),
    at(B.end, P.iggy),
    at(T, P.start),
  ]);
  k.ring(stage, ...P.exe, B.exeClick);
  k.ring(stage, ...P.open, B.openClick);
  k.ring(stage, ...P.more, B.moreClick, "ring--light");
  // Run anyway: the ring keeps pulsing through the hold, then the click
  for (let t = B.runArrive; t < B.runClick - 0.05; t += D.runPulse) k.ring(stage, ...P.run, t, "ring--light");
  k.ring(stage, ...P.run, B.runClick, "ring--light");
  k.ring(stage, ...P.iggy, B.iggyTap);
})();
