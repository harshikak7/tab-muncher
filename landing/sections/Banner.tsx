import type { Mascot } from "../../src/mascots/data";
import { LINKS } from "../release";

export function Banner({ mascot }: { mascot: Mascot }) {
  return (
    <section className="banner" aria-labelledby="banner-title">
      <img className="banner__pet" src={mascot.src} alt={`${mascot.label} the ${mascot.full.toLowerCase()}, waiting to be fed`} loading="lazy" />
      <div className="banner__body">
        <h2 id="banner-title">Feed your pet.</h2>
        <div className="banner__cta">
          <a className="pill pill--cream pill--lg" href={LINKS.exe}>
            ⬇ App .exe
          </a>
          <a className="pill pill--cream pill--lg" href={LINKS.extension}>
            ⬇ Extension .zip
          </a>
        </div>
        <p className="banner__alt">
          <a href="#steps">How to install</a> · <a href={LINKS.releases}>All files on GitHub</a>
        </p>
      </div>
    </section>
  );
}
