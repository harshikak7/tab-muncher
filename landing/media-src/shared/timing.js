// One place to retime clips. Every value is in SECONDS from the start of the loop.
// Scenes that use shared/keys.js read their beats from here (step 1 and 2 still use the
// percentages inside their own CSS; they can move here later).
//
// Rules of thumb when retiming:
//   - keep beats in increasing order and below T
//   - LEAD is how long before a click the cursor arrives; MOVE is roughly the travel time
//   - the last beat (reset) needs ~0.5s before T so the loop can return to frame 0
window.TIMING = {
  // Step 1 is a chain: each value is a DURATION, and the scene adds them up in order,
  // so lengthening one hold pushes everything after it (the loop length T follows, rounded to 24fps).
  "step-1": {
    MOVE: 0.45, // cursor glide between targets
    LEAD: 0.1, // cursor rests on a target this long before clicking
    POP: 0.2, // a window/bubble popping in

    startHold: 0.8, // Releases page, cursor still
    dlFill: 0.5, // download bar fills: with POP this is the ~0.7s hold on the download appearing
    dlHold: 0.1, // extra wait once it's done, before the cursor reaches "Open file"
    moreInfoHold: 0.8, // after More info: details + Run anyway visible (cursor glides meanwhile)
    runHold: 1.2, // cursor on Run anyway, ring pulsing, label fully up — the key moment
    runPulse: 0.4, // one ring pulse every runPulse during runHold
    salHold: 0.1, // picker open on Sal before the cursor sets off for Iggy
    hover: 0.1, // Iggy's hover (mouth opens a little, as in Welcome.tsx) before the tap
    iggyHold: 1.0, // Iggy selected, happy face
    endHold: 0.5, // still picture before fading back
    fadeOut: 0.2, // picker out
    fadeIn: 0.25, // Releases page back in = frame 0
  },

  "step-3": {
    T: 5, // loop length

    // shared motion feel
    LEAD: 0.18, // cursor arrives this long before each click
    MOVE: 0.45, // typical cursor travel time
    FADE: 0.2, // fade in/out of panels and labels

    // 1. Developer mode
    devLabelIn: 0.15, // "1 Developer mode" appears
    devClick: 0.85, // click on the toggle
    toggleFlip: 0.95, // toggle reaches ON (blue)
    devLabelOut: 1.25,
    toolbarIn: 1.05, // Load unpacked / Pack extension / Update slide in

    // 2. Load unpacked
    loadLabelIn: 1.4, // "2 Load unpacked" appears
    loadClick: 2.0, // click on Load unpacked
    loadLabelOut: 2.15,

    // 3. Folder picker
    pickerIn: 2.15, // "Select the extension directory" opens
    folderClick: 2.7, // select tab-muncher-extension
    selectClick: 3.2, // click Select Folder
    pickerOut: 3.35,

    // 4. Result
    cardIn: 3.5, // Tab Muncher Bridge card pops in, toggle ON
    resetStart: 4.5, // card, toolbar fade; Developer mode eases back OFF
    resetEnd: 4.85, // everything matches frame 0 from here to T
  },

  "step-4": {
    T: 6, // loop length
    LEAD: 0.2, // cursor arrives this long before each click
    REFLOW: 0.12, // tabs slide to their new widths after a tab opens or closes

    // the app's munch, copied from munchOne() in src/components/Overlay.tsx (seconds)
    CHOMP: {
      ANTIC: 0.2, // rear back, mouth opens to 0.4
      HOP: 0.3, // hop to the tab's x (app clamps this to 0.24–0.42 by distance)
      BITE: 0.12, // mouth wide open, body scales up
      HOLD: 0.08,
      SHUT: 0.07,
      CHEW_OPEN: 0.08, // two chews: mouth 0.6 then 0.42
      CHEW_SHUT: 0.07,
      EAT: 0.25, // the eaten tab shrinks away (from the bite)
      BOUNCE_UP: 0.11, // happy hop after eating
      BOUNCE_DOWN: 0.14,
      SETTLE: 0.22,
      BACK: 0.3, // hop back to the perch
      HAPPY: 1.0, // blush after eating
    },

    // beats
    close1Click: 0.5, // cursor clicks x on a tab -> munch 1
    chompBubble: 0.75, // how long "chomp!" stays up after munch 1
    addStart: 1.75, // background tabs start popping in...
    addGap: 0.15, // ...one every addGap...
    addCount: 4, // ...until 8 are open (the app worries at 8+)
    worryBubble: 1.2, // how long "uh oh… so many tabs" stays up
    close2Click: 2.7, // closes a tab -> munch 2 (7 left: calm again)
    close3Click: 2.95, // closes another -> munch 3, queued after munch 2
    tickAfterBite: 0.05, // "Tabs eaten" ticks up this long after each bite
    resetStart: 5.55, // fade out, snap back to frame 0, fade in
    resetEnd: 5.95,
  },
};
