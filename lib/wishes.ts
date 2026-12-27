import { unstable_cache } from "next/cache";
import { appsScriptConfigured, scriptPost } from "./appsScript";
import { getContent } from "./content";

export const WISHES_TAG = "wishes";
export type Wish = { id: string; name: string; message: string };

type Row = { submittedAt: string; name: string; message: string; attending?: string; guests?: number };

// RSVP rows are read with the admin secret on the server; only the name (surname as an initial) and the message leave it.
export const loadRows = unstable_cache(
  async (): Promise<Row[]> => {
    const res = await scriptPost("rsvps");
    return res.ok && Array.isArray(res.rows) ? (res.rows as Row[]) : [];
  },
  ["rsvp-rows"],
  { revalidate: 60, tags: [WISHES_TAG] }
);

const SUFFIX = /^(jr|sr|ii|iii|iv)\.?$/i;
const PARTICLE = /^(de|del|dela|delos|la|las|los|san|santa|sta\.?|van|von)$/i;

/** Titles and given names in full, surname as an initial: "Mr. Lance Valle" -> "Mr. Lance V", "Ana Dela Cruz" -> "Ana D". */
const publicName = (name: string) => {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  while (parts.length > 2 && SUFFIX.test(parts[parts.length - 1])) parts.pop();
  if (!parts.length) return "A guest";
  if (parts.length === 1) return parts[0];
  let start = parts.length - 1;
  while (start > 1 && PARTICLE.test(parts[start - 1])) start--;
  return `${parts.slice(0, start).join(" ")} ${[...parts[start]][0].toUpperCase()}`;
};

export async function getWishes(): Promise<Wish[]> {
  if (!appsScriptConfigured()) return [];
  const content = await getContent();
  if (content.rsvp.showWishes === false) return [];
  const hidden = new Set(content.rsvp.hiddenWishes ?? []);
  try {
    const rows = await loadRows();
    return rows
      .filter((r) => String(r.message || "").trim() && !hidden.has(String(r.submittedAt)))
      .reverse()
      .slice(0, 80)
      .map((r) => ({ id: String(r.submittedAt), name: publicName(r.name), message: String(r.message).trim().slice(0, 500) }));
  } catch (e) {
    console.error("Could not load wishes", e);
    return [];
  }
}
