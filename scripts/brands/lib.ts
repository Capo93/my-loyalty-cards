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

/** Lato dell'immagine (in pixel) su cui si misura il colore dominante. */
export const PIXEL_SAMPLE_SIZE = 64;

/**
 * Colore di marca da un'immagine (RGBA, 8 bit per canale): il colore che copre più superficie,
 * contando solo i pixel opachi e ignorando il bianco (fondo). Un colore saturo vince se copre
 * almeno MIN_CHROMATIC_SHARE della parte disegnata; altrimenti il logo è monocromo e vale il
 * suo tono scuro (es. nero). Null se l'immagine è vuota o tutta bianca.
 */
export function dominantPixelColor(rgba: Uint8Array): string | null {
  type Bucket = { count: number; r: number; g: number; b: number };
  const chromatic = new Map<number, Bucket>();
  const neutral = new Map<number, Bucket>();
  let drawn = 0;
  let chromaticCount = 0;
  for (let i = 0; i + 3 < rgba.length; i += 4) {
    const [r, g, b, a] = [rgba[i] ?? 0, rgba[i + 1] ?? 0, rgba[i + 2] ?? 0, rgba[i + 3] ?? 0];
    if (a < 160) continue; // trasparenza e bordi sfumati
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    if (min > 225) continue; // bianco o quasi: è il fondo
    drawn += 1;
    const saturated = max - min >= 48;
    if (saturated) chromaticCount += 1;
    const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
    const buckets = saturated ? chromatic : neutral;
    const bucket = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
    bucket.count += 1;
    bucket.r += r;
    bucket.g += g;
    bucket.b += b;
    buckets.set(key, bucket);
  }
  if (drawn === 0) return null;
  const pool = chromaticCount / drawn >= MIN_CHROMATIC_SHARE ? chromatic : neutral;
  let best: [number, Bucket] | null = null;
  for (const entry of pool) {
    // A parità di conteggio vince la chiave minore: il risultato non dipende dall'ordine.
    if (
      !best ||
      entry[1].count > best[1].count ||
      (entry[1].count === best[1].count && entry[0] < best[0])
    )
      best = entry;
  }
  if (!best) return null;
  const { count, r, g, b } = best[1];
  return normalizeHex(
    [r, g, b]
      .map((c) =>
        Math.round(c / count)
          .toString(16)
          .padStart(2, '0'),
      )
      .join(''),
  );
}

/** Quota minima di pixel saturi perché un logo non sia considerato monocromo. */
const MIN_CHROMATIC_SHARE = 0.12;

/**
 * Icone dichiarate da una pagina HTML, dalla più grande alla più piccola, come URL assoluti;
 * in coda le posizioni convenzionali (/apple-touch-icon.png, /favicon.ico).
 */
export function siteIconUrls(html: string, pageUrl: string): string[] {
  const found: { url: string; score: number }[] = [];
  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    const tag = m[0];
    const rel = /\brel\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]?.toLowerCase() ?? '';
    const href = /\bhref\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1];
    if (!href || !/(^|\s)(icon|apple-touch-icon(-precomposed)?)(\s|$)/.test(rel)) continue;
    const sizes = /\bsizes\s*=\s*["'](\d+)x\d+["']/i.exec(tag)?.[1];
    const isSvg = /\.svg(\?|$)/i.test(href) || /image\/svg/i.test(tag);
    const score = isSvg ? 1000 : sizes ? Number(sizes) : rel.includes('apple') ? 180 : 16;
    try {
      found.push({ url: new URL(href, pageUrl).href, score });
    } catch {
      // href non valido: si ignora
    }
  }
  found.sort((a, b) => b.score - a.score || a.url.localeCompare(b.url));
  const origin = new URL(pageUrl).origin;
  const urls = [
    ...found.map((f) => f.url),
    `${origin}/apple-touch-icon.png`,
    `${origin}/favicon.ico`,
  ];
  return [...new Set(urls)];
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

/** Parte della risposta di api.brandfetch.io/v2/brands/{dominio} usata dallo script. */
export interface BrandfetchBrand {
  isNsfw?: boolean;
  /** Scheda rivendicata dal brand: colori e loghi caricati dal brand stesso. */
  claimed?: boolean;
  colors?: { hex: string; type?: string }[];
  logos?: {
    type?: string;
    theme?: string | null;
    formats?: { src: string; format: string; width?: number | null }[];
  }[];
}

/** Ordine di preferenza dei tipi di colore di Brandfetch: "brand" e "accent" sono la marca. */
const BRANDFETCH_COLOR_TYPES = ['brand', 'accent', 'dark', 'light'];

/**
 * Colore di marca dichiarato su Brandfetch, oppure null. Si scartano i quasi bianchi: come fondo
 * del riquadro non distinguono il brand (e la targa del logo è già bianca).
 */
export function pickBrandfetchColor(brand: BrandfetchBrand): string | null {
  const usable = (brand.colors ?? []).flatMap((c) => {
    const hex = normalizeHex(c.hex);
    return hex && Math.min(...hexToRgb(hex)) <= 235 ? [{ hex, type: c.type }] : [];
  });
  for (const type of BRANDFETCH_COLOR_TYPES) {
    const hit = usable.find((c) => c.type === type);
    if (hit) return hit.hex;
  }
  return null;
}

/**
 * Loghi di Brandfetch adatti a una targa bianca, dal migliore: prima il logo esteso, poi il
 * simbolo, poi l'icona; tema "dark" (logo scuro, per fondi chiari) o senza tema; SVG prima di PNG.
 * I loghi a tema "light" (chiari, per fondi scuri) sul bianco sparirebbero: esclusi.
 */
export function brandfetchLogoCandidates(
  brand: BrandfetchBrand,
): { src: string; format: 'svg' | 'png' | 'jpeg'; type: string }[] {
  const typeRank = (t: string | undefined) => ['logo', 'symbol', 'icon'].indexOf(t ?? '');
  const formatRank = (f: string) => ['svg', 'png', 'jpeg'].indexOf(f);
  const out: { src: string; format: 'svg' | 'png' | 'jpeg'; type: string; rank: number }[] = [];
  for (const logo of brand.logos ?? []) {
    const type = typeRank(logo.type);
    if (type < 0 || logo.theme === 'light') continue;
    for (const f of logo.formats ?? []) {
      const format = formatRank(f.format);
      if (format < 0 || !/^https:\/\//.test(f.src)) continue;
      out.push({
        src: f.src,
        format: f.format as 'svg' | 'png' | 'jpeg',
        type: logo.type ?? '',
        rank: type * 10 + format,
      });
    }
  }
  return out
    .sort((a, b) => a.rank - b.rank || a.src.localeCompare(b.src))
    .map(({ src, format, type }) => ({ src, format, type }));
}
