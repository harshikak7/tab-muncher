// Tiny keyframe helper for scenes timed from shared/timing.js.
//   const k = Keys(T)
//   k(".panel", [[0, { opacity: 0 }], [1.2, { opacity: 0 }], [1.4, { opacity: 1 }]])
// Times are seconds. Each element gets one looping Web Animation of length T, which
// shared/timeline.js can pause and seek frame by frame. A style may carry `easing` for the
// segment that follows it. Missing 0s / T ends are filled by holding the nearest frame.
window.Keys = (T) => {
  document.documentElement.style.setProperty("--T", `${T}s`);
  const clamp = (v) => Math.min(1, Math.max(0, v));

  const k = (target, frames) => {
    const els = typeof target === "string" ? document.querySelectorAll(target) : [target];
    const kf = frames.map(([t, style]) => ({ ...style, offset: clamp(t / T) }));
    if (kf[0].offset > 0) kf.unshift({ ...kf[0], offset: 0 });
    if (kf[kf.length - 1].offset < 1) kf.push({ ...kf[kf.length - 1], offset: 1, easing: "linear" });
    for (const el of els) el.animate(kf, { duration: T * 1000, iterations: Infinity, fill: "both", easing: "linear" });
  };

  /** Hidden until `from`, visible until `to` (fades of length `fade`). */
  k.show = (target, from, to, fade = 0.2, hidden = {}, shown = {}) =>
    k(target, [
      [0, { opacity: 0, ...hidden }],
      [from, { opacity: 0, ...hidden }],
      [from + fade, { opacity: 1, ...shown }],
      [to, { opacity: 1, ...shown }],
      [to + fade, { opacity: 0, ...hidden }],
    ]);

  /** A click ring at (x, y) that bursts at time t. */
  k.ring = (stage, x, y, t, cls = "") => {
    const r = document.createElement("span");
    r.className = `ring ${cls}`;
    r.style.left = `${x}px`;
    r.style.top = `${y}px`;
    stage.appendChild(r);
    k(r, [
      [0, { opacity: 0, scale: "0.4" }],
      [t - 0.01, { opacity: 0, scale: "0.4" }],
      [t, { opacity: 0.95, scale: "0.4" }],
      [t + 0.3, { opacity: 0, scale: "1.5" }],
    ]);
  };

  /**
   * Cursor path. points: [time, x, y, click?]. The cursor glides between points
   * (ease in-out) and dips in scale for 0.07s at each click.
   */
  k.cursor = (el, points) => {
    const frames = [];
    let last = 0;
    for (const [t0, x, y, click] of points) {
      // keep times increasing even if two clicks are closer together than LEAD + the press
      const t = Math.max(t0, last);
      const pos = `${x}px ${y}px`;
      frames.push([t, { translate: pos, scale: "1", easing: "cubic-bezier(0.45, 0, 0.25, 1)" }]);
      if (click) {
        frames.push([t + 0.035, { translate: pos, scale: "0.85" }]);
        frames.push([t + 0.09, { translate: pos, scale: "1", easing: "cubic-bezier(0.45, 0, 0.25, 1)" }]);
      }
      last = frames[frames.length - 1][0];
    }
    k(el, frames);
  };

  return k;
};
