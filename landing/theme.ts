// Per-mascot themes, sampled from each sprite's own colours (src/mascots/art/*.webp).
//   tint   – light surface (lightness 90%+); text on it is always --ink or the theme ink
//   accent – the sprite's body colour; decorative fills only (some are < 3:1 on the base)
//   strong – buttons / focus / banner; white text on it is >= 4.5:1
//   ink    – deep hue-tinted text for use on the tint
import type { CSSProperties } from "react";
import type { MascotId } from "../src/mascots/data";

export interface Theme {
  tint: string;
  accent: string;
  strong: string;
  ink: string;
  species: string;
  mood: string;
  line: string;
}

export const THEMES: Record<MascotId, Theme> = {
  salamander: { tint: "#fde8d6", accent: "#e66620", strong: "#b1460c", ink: "#3d1e0c", species: "Salamander", mood: "Quiet", line: "Never forgets a tab." },
  narwhal: { tint: "#e2eff3", accent: "#1f7294", strong: "#1a6482", ink: "#0d2e3c", species: "Narwhal", mood: "Cheerful", line: "Waves at every close." },
  iguana: { tint: "#eef3da", accent: "#3aa469", strong: "#24744a", ink: "#173a27", species: "Iguana", mood: "Calm", line: "Judges your tabs silently." },
  "hermit-crab": { tint: "#f9e5df", accent: "#c94d40", strong: "#a83b2f", ink: "#3f1712", species: "Hermit crab", mood: "Shy", line: "Hoards tabs, then lets go." },
  "baby-dragon": { tint: "#fdf0d6", accent: "#fb6e60", strong: "#c2402f", ink: "#3f1a12", species: "Baby dragon", mood: "Hungry", line: "Tiny, warm, always snacking." },
};

/** CSS custom properties for a mascot's theme (registered with @property so they animate). */
export function themeVars(id: MascotId): CSSProperties {
  const t = THEMES[id];
  return {
    ["--tint" as string]: t.tint,
    ["--accent" as string]: t.accent,
    ["--strong" as string]: t.strong,
    ["--tink" as string]: t.ink,
  };
}
