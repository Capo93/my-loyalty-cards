/**
 * Funzioni pure dello script del catalogo brand (scripts/build-brands.ts), testate a parte.
 * Niente I/O: solo trasformazioni di dati.
 */

export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/&/g, ' e ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function normalizeName(value: string): string {
  return slugify(value).replace(/-/g, '');
}

export function normalizeHex(value: string): string | null {
  const v = value.trim().replace(/^#/, '');
  if (/^[0-9a-f]{6}$/i.test(v)) return `#${v.toUpperCase()}`;
  if (/^[0-9a-f]{3}$/i.test(v)) {
    return `#${[...v]
      .map((c) => c + c)
      .join('')
      .toUpperCase()}`;
  }
  return null;
}

export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Colore dominante "di marca" in un SVG: il più frequente escludendo bianchi, neri e grigi. */
export function dominantSvgColor(svg: string): string | null {
  const counts = new Map<string, number>();
  const add = (hex: string | null) => {
    if (!hex) return;
    const [r, g, b] = hexToRgb(hex);
    if (Math.max(r, g, b) - Math.min(r, g, b) < 30) return; // grigi, bianco e nero
    counts.set(hex, (counts.get(hex) ?? 0) + 1);
  };
  for (const m of svg.matchAll(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)) {
    add(normalizeHex(m[1] ?? ''));
  }
  for (const m of svg.matchAll(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/g)) {
    add(
      normalizeHex([m[1], m[2], m[3]].map((c) => Number(c).toString(16).padStart(2, '0')).join('')),
    );
  }
  let best: string | null = null;
  let bestCount = 0;
  for (const [hex, count] of [...counts.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    if (count > bestCount) {
      best = hex;
      bestCount = count;
    }
  }
  return best;
}

/**
 * Un SVG finisce negli asset dell'app (sul web servito dalla sua origine): niente script,
 * gestori di eventi, contenuti HTML incorporati né riferimenti esterni.
 */
export function isSafeSvg(svg: string): boolean {
  if (/<script\b/i.test(svg) || /\son\w+\s*=/i.test(svg)) return false;
  if (/<foreignObject\b/i.test(svg)) return false;
  if (/javascript:/i.test(svg)) return false;
  // Solo riferimenti interni (#id) o immagini incorporate (data:image/...).
  for (const m of svg.matchAll(/(?:xlink:)?href\s*=\s*["']\s*([^"']*)["']/gi)) {
    const ref = m[1] ?? '';
    if (!ref.startsWith('#') && !/^data:image\/(png|jpeg|gif|webp);/i.test(ref)) return false;
  }
  if (/url\(\s*["']?\s*(?!#)[^)]/i.test(svg.replace(/url\(\s*["']?\s*data:image\//gi, ''))) {
    return false;
  }
  return true;
}

export interface IdCandidate {
  name: string;
  wikidata: string | null;
}

/** Id pubblicati in precedenza (da brands.sources.json): le carte salvate li usano come chiave. */
export interface PublishedIds {
  byWikidata: Map<string, string>;
  byName: Map<string, string>;
}

/**
 * Assegna gli id ai candidati (già in ordine stabile). Un brand già pubblicato riprende sempre
 * il suo id (per ID Wikidata, poi per nome), così una rigenerazione non rompe le carte salvate;
 * per i nuovi si usa lo slug del nome, con suffisso in caso di collisione.
 */
export function assignBrandIds(
  candidates: readonly IdCandidate[],
  published: PublishedIds,
): string[] {
  const reused = candidates.map((c) => {
    const byQid = c.wikidata ? published.byWikidata.get(c.wikidata) : undefined;
    return byQid ?? (c.wikidata ? undefined : published.byName.get(normalizeName(c.name)));
  });
  const used = new Set<string>();
  for (const id of reused) if (id) used.add(id);
  // Anche gli id pubblicati non riassegnati restano riservati: non si riusano per altri brand.
  for (const id of published.byWikidata.values()) used.add(id);
  for (const id of published.byName.values()) used.add(id);
  return candidates.map((c, i) => {
    const previous = reused[i];
    if (previous) return previous;
    const base = slugify(c.name) || 'brand';
    let id = base;
    if (used.has(id)) id = `${base}-${(c.wikidata ?? normalizeName(c.name)).toLowerCase()}`;
    let n = 2;
    while (used.has(id)) id = `${base}-${n++}`;
    used.add(id);
    return id;
  });
}
