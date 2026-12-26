"use client";
// The Entourage, laid out like a printed programme on an arched card: every role meets at the centre line
// (left side right-aligned, right side left-aligned), with a fine dotted rule between the parts.
// Only Approved people are shown.
import { siteEntourage, customGroups, type Group as GroupKey } from "@/lib/entourage";
import { useWedding } from "./WeddingProvider";
import Photo from "./Photo";
import { ButterflyArt } from "./ButterflyArt";

type Col = { title: string; names: string[] };
const at = (i: number) => ({ ["--i" as string]: i });
const inTwos = <T,>(a: T[]) => Array.from({ length: Math.ceil(a.length / 2) }, (_, i) => a.slice(i * 2, i * 2 + 2));

// butterflies resting on the card's edge, never over a name: [left %, top %, size, turn, tone (ButterflyArt)].
// ARCH: % of the arched top (so they sit on the curve at any width); SIDES: % of the whole card
const ARCH: number[][] = [[82.1, 23.4, 0.95, 38, 0], [11.7, 35.7, 0.7, -48, 2], [89.5, 38.5, 0.5, 70, 4]];
const SIDES: number[][] = [[0, 43, 0.62, -30, 1], [100, 66, 0.72, 28, 3], [3, 99.3, 0.8, -22, 0], [97, 99.6, 0.55, 34, 2]];
const Flies = ({ spots, id }: { spots: number[][]; id: string }) => spots.map(([x, y, size, turn, tone], i) => (
  <span key={i} className={`ent-fly reveal d${(i % 3) + 1} ${x > 50 ? "from-right" : ""}`} style={{ left: `${x}%`, top: `${y}%` }}>
    {/* the outer span stays on the landing spot (it is what the scroll reveal watches); only this one flies in */}
    <span className="ent-fly-in"><span className="bfly is-resting" style={{ transform: `rotate(${turn}deg) scale(${size})`, ["--rest-delay" as string]: `${-(i * 0.9 + tone * 0.4)}s` }}>
      <ButterflyArt id={`${id}${i}`} tone={tone} />
    </span></span>
  </span>
));

const Rule = () => <div className="ent-rule" aria-hidden />;

/** Rows of two names meeting at the centre. A row with one name can sit on its own side (""), or centred. */
function Rows({ rows }: { rows: string[][] }) {
  return (
    <ul className="ent-names ent-couples">
      {rows.map((r, i) => (
        <li key={r.join() + i} style={at(i)} className={r.length === 1 ? "is-solo" : undefined}>
          {r.map((n, j) => <span key={j} className={r.length === 1 ? undefined : j === 0 ? "is-left" : "is-right"}>{n}</span>)}
        </li>
      ))}
    </ul>
  );
}

/** One role: its heading in the centre, its names two by two underneath (an odd last one is centred). */
function Group({ col, rows }: { col: Col; rows?: string[][] }) {
  if (!col.names.length) return null;
  return (
    <div className="ent-row reveal">
      <h3 className="ent-role">{col.title}</h3>
      <Rows rows={rows ?? inTwos(col.names)} />
    </div>
  );
}

/** Two roles facing each other, their names level with one another; one alone is centred. */
function Pair({ cols }: { cols: Col[] }) {
  const shown = cols.filter((c) => c.names.length);
  if (shown.length < 2) return shown.length ? <Group col={shown[0]} /> : null;
  return (
    <div className="ent-row ent-pair reveal">
      {shown.map((c, i) => (
        <div key={c.title + i} className={`ent-col ${i === 0 ? "is-left" : "is-right"}`}>
          <h3 className="ent-role">{c.title}</h3>
          <ul className="ent-names">{c.names.map((n, j) => <li key={n + j} style={at(j)}>{n}</li>)}</ul>
        </div>
      ))}
    </div>
  );
}

/** Singers, musicians, coordinators…: each name with its part underneath. */
function Crew({ title, people }: { title: string; people: { name: string; part?: string }[] }) {
  return (
    <div className="ent-row reveal">
      <h3 className="ent-role">{title}</h3>
      <ul className="ent-names">
        {people.map((p, i) => (
          <li key={p.name + i} style={at(i)}>{p.name}{p.part && <small className="ent-part">{p.part}</small>}</li>
        ))}
      </ul>
    </div>
  );
}

const BEARER_ORDER = ["Bible Bearer", "Ring Bearer", "Coin Bearer", "Banner Bearer"];

export default function Entourage() {
  const wedding = useWedding();
  // only people who said yes (Approved in the Invites sheet) are shown
  const g = siteEntourage(wedding.invites, wedding.customRoles);
  const crew = (wedding.crew ?? []).map((c) => ({ ...c, people: (c.people ?? []).filter((p) => p.name?.trim()) })).filter((c) => c.people.length);
  if (!Object.values(g).some((l) => l.length) && !crew.length) return null;
  const names = (k: GroupKey) => g[k].map((m) => m.invite.name);
  const col = (title: string, k: GroupKey): Col => ({ title, names: names(k) });
  const familyWord = (k: GroupKey) => (g[k].some((m) => /family/i.test(m.invite.role)) ? "Family" : "Parents");

  // Principal Sponsors: gentlemen (Ninong) left, ladies (Ninang) right. A Ninong followed by a Ninang in the
  // invite list are a couple and share a row; anyone else sits alone on their own side.
  const sponsors = [...g.ninongs.map((m) => ({ m, female: false })), ...g.ninangs.map((m) => ({ m, female: true }))].sort((a, b) => a.m.index - b.m.index);
  const sponsorRows: string[][] = [];
  for (let i = 0; i < sponsors.length; i++) {
    const { m, female } = sponsors[i], next = sponsors[i + 1];
    if (!female && next?.female) { sponsorRows.push([m.invite.name, next.m.invite.name]); i++; }
    else sponsorRows.push(female ? ["", m.invite.name] : [m.invite.name, ""]);
  }

  const secondary = [col("Candle Sponsors", "candleSponsors"), col("Veil Sponsors", "veilSponsors"), col("Cord Sponsors", "cordSponsors")].filter((c) => c.names.length);
  // bearers: Bible, Ring, Coin first (in that order), then any other bearer title
  const bearerTitles = [...new Set([...BEARER_ORDER, ...g.bearers.map((m) => m.sub ?? "Bearer")])];
  const bearers = bearerTitles.map((t) => ({ title: t, names: g.bearers.filter((m) => (m.sub ?? "Bearer") === t).map((m) => m.invite.name) })).filter((c) => c.names.length);
  const extra = customGroups(g.custom, wedding.customRoles).map((c) => ({ title: c.label, names: c.members.map((m) => m.invite.name) }));
  const matron = g.maidOfHonor.some((m) => /matron/i.test(m.invite.role));

  // the parts of the programme, in order; empty ones are left out so the rules between them stay right
  const parts: [string, boolean, React.ReactNode][] = [
    ["parents", !!(g.parentsGroom.length + g.parentsBride.length),
      <Pair key="p" cols={[col(`${familyWord("parentsGroom")} of the Groom`, "parentsGroom"), col(`${familyWord("parentsBride")} of the Bride`, "parentsBride")]} />],
    ["principal", !!sponsors.length, <Group key="p" col={{ title: "Principal Sponsors", names: sponsors.map((s) => s.m.invite.name) }} rows={sponsorRows} />],
    ["secondary", !!secondary.length, secondary.map((c) => <Group key={c.title} col={c} />)],
    ["honor", !!(g.bestMan.length + g.maidOfHonor.length), <Pair key="p" cols={[col("Best Man", "bestMan"), col(matron ? "Matron of Honor" : "Maid of Honor", "maidOfHonor")]} />],
    ["squad", !!(g.groomSquad.length + g.brideSquad.length), <Pair key="p" cols={[col("Groomsmen", "groomSquad"), col("Bridesmaids", "brideSquad")]} />],
    ["bearers", !!bearers.length, inTwos(bearers).map((two) => <Pair key={two[0].title} cols={two} />)],
    ["flowers", !!g.flowerGirls.length, <Group key="p" col={col("Flower Girls", "flowerGirls")} />],
    ["extra", !!extra.length, inTwos(extra).map((two) => <Pair key={two[0].title} cols={two} />)],
    ["crew", !!crew.length, crew.map((c, i) => <Crew key={c.title + i} title={c.title} people={c.people} />)],
  ];

  return (
    <section id="entourage" className="sec-dark">
      <div className="ent-hero">
        <div className="bg-photo kenburns"><Photo name="entourage" alt="" /></div>
        <div className="shade" />
      </div>
      <div className="section entourage">
        <div className="ent-card">
          <div className="ent-flies" aria-hidden>
            <div className="ent-arch"><Flies spots={ARCH} id="ea" /></div>
            <Flies spots={SIDES} id="es" />
          </div>
          <header className="ent-head reveal">
            <h2 className="ent-heading">The Entourage</h2>
            {wedding.entourageFamilies && <p className="ent-families">{wedding.entourageFamilies}</p>}
          </header>
          <div className="ent-row ent-pair ent-couple reveal">
            {([["is-left", wedding.groomFull || wedding.groom, "Groom"], ["is-right", wedding.brideFull || wedding.bride, "Bride"]] as const).map(([side, name, role]) => (
              <p key={role} className={side}>{name}<small>{role}</small></p>
            ))}
          </div>
          {parts.filter(([, show]) => show).map(([key, , body]) => (
            <div key={key}><Rule />{body}</div>
          ))}
        </div>
      </div>
    </section>
  );
}
