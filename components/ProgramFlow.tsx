"use client";
import { useWedding } from "./WeddingProvider";
import Photo from "./Photo";

/** "Program Flow": a photo banner (shared with the Dress Code section), then the day as a simple list of times. */
export default function ProgramFlow() {
  const p = useWedding().program;
  if (!p.items.length) return null;
  return (
    <section id="program" className="sec-cream prog">
      <div className="dress-hero">
        <div className="bg-photo"><Photo name="program" alt="" /></div>
        <div className="shade" />
        <div className="inner">
          {p.eyebrow && <p className="eyebrow">{p.eyebrow}</p>}
          {p.title && <h2 className="title">{p.title}</h2>}
          <div className="rule" />
        </div>
      </div>
      <div className="section prog-body">
        <header className="prog-head">
          {p.label && <p className="prog-label">{p.label}</p>}
          {p.subtitle && <h3 className="prog-sub">{p.subtitle}</h3>}
          {p.intro && <p className="prog-intro">{p.intro}</p>}
        </header>
        <ol className="prog-list">
          {p.items.map((s, i) => (
            <li key={s.label + i}>
              <span className="prog-time">{s.time}</span>
              <div className="prog-what">
                <h4>{s.label}</h4>
                {s.place && <p>{s.place}</p>}
                {s.note && <p className="prog-note">{s.note}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
