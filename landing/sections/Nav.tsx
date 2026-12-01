// Sticky primary nav. Links are plain anchors: the browser scrolls (smoothly unless reduced motion,
// see html { scroll-behavior } in landing.css) and updates the URL hash for deep links.
import { useEffect, useRef, useState } from "react";
import type { Mascot } from "../../src/mascots/data";

const LINKS = [
  { id: "pets", label: "Meet the pets" },
  { id: "steps", label: "Get it in 4 steps" },
  { id: "behavior", label: "What it does" },
] as const;

export function Nav({ mascot }: { mascot: Mascot }) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* A section is "in view" while it crosses a line just under the navbar's reading zone. */
  useEffect(() => {
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting);
        setActive(LINKS.find((l) => seen.get(l.id))?.id ?? null);
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    for (const l of LINKS) {
      const el = document.getElementById(l.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  /* Mobile menu: close on Escape (focus back to the button) and on outside click. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      btnRef.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <header className={`nav ${scrolled ? "is-scrolled" : ""}`}>
      <nav className="nav__in" aria-label="Primary">
        <a className="brand" href="#top" aria-label="Tab Muncher, back to top">
          <span className="brand__icon">
            <img src={mascot.src} alt={`${mascot.label} the ${mascot.full.toLowerCase()}`} />
          </span>
          Tab Muncher
        </a>
        <div className="nav__menu" ref={menuRef}>
          <button
            ref={btnRef}
            className="nav__toggle"
            aria-expanded={open}
            aria-controls="nav-links"
            aria-label="Sections"
            onClick={() => setOpen((o) => !o)}
          >
            <span aria-hidden />
          </button>
          <ul className={`nav__links ${open ? "is-open" : ""}`} id="nav-links">
            {LINKS.map((l) => (
              <li key={l.id}>
                <a href={`#${l.id}`} aria-current={active === l.id ? "true" : undefined} onClick={() => setOpen(false)}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <a className="pill pill--strong" href="#steps">
          Download
        </a>
      </nav>
    </header>
  );
}
