"use client";
import { useWedding } from "./WeddingProvider";
import Monogram from "./Monogram";
import CoupleName from "./CoupleName";
import SectionDeco from "./SectionDeco";
import { WELCOME_COLUMNS, defaultWedding } from "@/lib/wedding";

/** Welcome section, right below the hero: a framed card with the monogram, the welcome message, the couple's sign-off and a closing Bible verse. */
export default function Invitation() {
  const wedding = useWedding();
  const paragraphs = (wedding.invitation ?? "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <section id="welcome" className="invite center has-deco">
      {/* the opening screen's wine, with its own photos in two staggered columns on each side (above and below the letter on phones) */}
      <div className="invite-bg" aria-hidden>
        <div className="intro-bg" />
        {WELCOME_COLUMNS.map((kinds, col) => {
          const first = WELCOME_COLUMNS.slice(0, col).join("").length;
          return (
            <div key={col} className={`wp-col wp-col-${col + 1}`}>
              {[...kinds].map((k, i) => (
                <figure key={i} className={`wp wp-${k} wp${first + i + 1}`}>
                  <img src={wedding.photos.welcome?.[first + i] || defaultWedding.photos.welcome[first + i]} alt="" loading="lazy" decoding="async" />
                </figure>
              ))}
            </div>
          );
        })}
        <div className="intro-shade" />
        <div className="intro-linen" />
      </div>
      <SectionDeco spots={["bl", "br"]} frame={false} />
      <div className="invite-card narrow reveal">
        <span className="invite-mono" aria-hidden><Monogram /></span>
        {wedding.invitationTitle && <h2 className="invite-title">{wedding.invitationTitle}</h2>}
        <span className="invite-orn" aria-hidden>
          <svg viewBox="0 0 160 14" fill="none" stroke="currentColor" strokeWidth=".8" strokeLinecap="round">
            <path d="M8 7 H64 M96 7 H152" />
            <path d="M80 2.5 L84.5 7 L80 11.5 L75.5 7 Z" fill="currentColor" fillOpacity=".25" />
            <path d="M73 7 q -5 -5 -10 -2.5 q 4 3.5 10 2.5 Z M87 7 q 5 -5 10 -2.5 q -4 3.5 -10 2.5 Z" fill="currentColor" fillOpacity=".2" />
          </svg>
        </span>
        <div className="invite-text">
          {paragraphs.map((p, i) => <p key={i} className={i === 0 && p.length < 60 && p.endsWith(",") ? "invite-dear" : undefined}>{p}</p>)}
        </div>
        {wedding.invitationSignoff && <p className="invite-sign">{wedding.invitationSignoff}</p>}
        <p className="invite-names"><CoupleName /></p>
        <p className="invite-date">{wedding.dateLabel}</p>
        {wedding.invitationVerse && (
          <blockquote className="invite-verse">
            <p>{wedding.invitationVerse}</p>
            {wedding.invitationVerseRef && <cite>{wedding.invitationVerseRef}</cite>}
          </blockquote>
        )}
      </div>
    </section>
  );
}
