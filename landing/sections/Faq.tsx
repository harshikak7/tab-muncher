import { LINKS } from "../release";

const QA = [
  {
    q: "Windows says “unknown publisher”?",
    a: (
      <>
        The installer isn’t code-signed yet, so Windows doesn’t recognise it. Click <b>More info</b>, then <b>Run anyway</b>.
      </>
    ),
  },
  {
    q: "Is it safe?",
    a: (
      <>
        All the code is <a href={LINKS.repo}>on GitHub</a>. The extension only shares tab order and window positions with the app on your
        computer, never URLs or page titles.
      </>
    ),
  },
  {
    q: "Why “load unpacked”?",
    a: <>The extension is open source and not on the Chrome Web Store yet, so Chrome loads it from the folder you extracted.</>,
  },
];

export function Faq() {
  return (
    <section className="sec faq" aria-labelledby="faq-title">
      <header className="shead">
        <span className="mono">04 / Answers</span>
        <h2 id="faq-title">Quick answers</h2>
      </header>
      <div className="faq__list">
        {QA.map(({ q, a }) => (
          <details key={q}>
            <summary>
              {q}
              <span className="faq__icon" aria-hidden />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
