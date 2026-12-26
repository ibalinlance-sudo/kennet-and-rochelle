"use client";
// "Program Flow": a photo banner (shared with the Dress Code section), then the day as a centre-line timeline.
// Drawings and words alternate sides. Scroll animation: each moment slides in from its own side, and a glowing
// light travels down the line with the reader, lighting each moment's dot as it passes (and dimming it on the way back up).
import { useEffect, useRef } from "react";
import { useWedding } from "./WeddingProvider";
import Photo from "./Photo";

/** The drawing for a moment, picked from the words in its name (first match wins), so moments added in the dashboard get one too. */
const ART: [RegExp, string][] = [
  [/firework|sparkl/i, "fireworks"],
  [/photo|picture|pictorial/i, "photos"],
  [/cocktail|toast|drinks/i, "cocktail"],
  [/cake/i, "cake"],
  [/dinner|lunch|feast|meal|buffet/i, "feast"],
  [/danc|party/i, "dance"],
  [/\bend\b|send.?off|farewell|depart/i, "car"],
  [/program|reception|entrance/i, "entrance"],
  [/ceremony|vows|\brings?\b/i, "ceremony"],
  [/church|chapel|mass/i, "arrival"],
];
const artFor = (label: string) => `/images/timeline/${ART.find(([re]) => re.test(label))?.[1] ?? "speeches"}.webp`; // speeches = the bells

export default function ProgramFlow() {
  const p = useWedding().program;
  const list = useRef<HTMLOListElement>(null);
  const count = p.items.length;

  useEffect(() => {
    const ol = list.current;
    // without this effect (or with reduced motion) everything simply shows, fully lit
    if (!ol || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rows = Array.from(ol.querySelectorAll<HTMLElement>(".prog-row"));
    ol.classList.add("anim");
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const box = ol.getBoundingClientRect();
      const light = Math.min(Math.max(vh * 0.62 - box.top, 0), box.height); // how far down the line the light has come
      ol.style.setProperty("--light", `${light}px`);
      ol.style.setProperty("--lit", String(box.height ? light / box.height : 0));
      ol.classList.toggle("moving", light > 0 && light < box.height);
      for (const row of rows) {
        const r = row.getBoundingClientRect();
        if (r.top < vh * 0.86) row.classList.add("in");
        else if (r.top > vh) row.classList.remove("in"); // fully below the screen again: play it next time
        row.classList.toggle("on", light >= r.top - box.top + r.height / 2);
      }
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      ol.classList.remove("anim");
    };
  }, [count]);

  if (!count) return null;
  return (
    <section id="program" className="sec-cream prog">
      <div className="dress-hero">
        <div className="bg-photo"><Photo name="program" alt="" /></div>
        <div className="shade" />
        <div className="inner">
          {p.eyebrow && <p className="eyebrow">{p.eyebrow}</p>}
          {p.title && <h2 className="title">{p.title}</h2>}
        </div>
      </div>
      <div className="section prog-body">
        <header className="prog-head reveal">
          <div className="prog-orn" aria-hidden><i /></div>
          {p.label && <p className="prog-label">{p.label}</p>}
          {p.subtitle && <h3 className="prog-sub">{p.subtitle}</h3>}
          {p.intro && <p className="prog-intro">{p.intro}</p>}
          <div className="prog-rule" aria-hidden />
        </header>
        <ol ref={list} className="prog-list">
          {p.items.map((s, i) => {
            const art = `url("${artFor(s.label)}")`;
            return (
              <li key={s.label + i} className="prog-row">
                <span className="prog-art" aria-hidden style={{ WebkitMaskImage: art, maskImage: art }} />
                <span className="prog-node" aria-hidden />
                <div className="prog-what">
                  <p className="prog-time">{s.time}</p>
                  <h4>{s.label}</h4>
                  {s.place && <p>{s.place}</p>}
                  {s.note && <p className="prog-note">{s.note}</p>}
                </div>
              </li>
            );
          })}
          <li className="prog-orb" role="presentation" aria-hidden />
        </ol>
      </div>
    </section>
  );
}
