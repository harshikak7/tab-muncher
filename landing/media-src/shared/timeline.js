// Every scene is plain CSS keyframes on one loop of length --T (set on <html>, e.g. 5s).
// Opened normally in a browser, the scene just plays (handy while editing).
// Opened with ?render, all animations are paused and render.mjs drives them frame by frame
// through window.__seek(seconds), so every render is identical and the loop is frame-perfect.
(() => {
  const render = new URLSearchParams(location.search).has("render");
  if (render) document.documentElement.classList.add("is-render");

  window.__ready = (async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((img) => (img.complete ? null : new Promise((r) => (img.onload = img.onerror = r)))),
    );
    // let one frame lay out before seeking
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return true;
  })();

  // Scenes with state that is easier to compute than to keyframe register a function of time.
  const hooks = [];
  window.__onFrame = (fn) => {
    hooks.push(fn);
    fn(0);
  };

  window.__seek = (seconds) => {
    for (const a of document.getAnimations()) {
      a.pause();
      a.currentTime = seconds * 1000;
    }
    for (const fn of hooks) fn(seconds);
  };

  if (!render) {
    const loop = () => {
      if (hooks.length) {
        const T = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--T")) || 5;
        const t = ((document.timeline.currentTime ?? performance.now()) / 1000) % T;
        for (const fn of hooks) fn(t);
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
})();
