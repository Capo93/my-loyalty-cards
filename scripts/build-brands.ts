/**
 * Costruisce il catalogo dei brand (issue #4).
 *
 *   npm run brands:build             # usa la cache se presente
 *   npm run brands:build -- --refresh  # riscarica tutte le fonti
 *
 * Fonti, in ordine: name-suggestion-index (brand presenti in Italia + lista seed),
 * Wikidata (P154 logo, P465 colore, P856 sito), Wikimedia Commons (file del logo e licenza).
 * Fallback facoltativi per i loghi mancanti, solo se è definita la variabile d'ambiente:
 * LOGO_DEV_TOKEN (Logo.dev) e BRANDFETCH_CLIENT_ID (Brandfetch). Le chiavi non vanno mai committate.
 *
 * Output (deterministico: rieseguendo con gli stessi dati i file non cambiano):
 *   src/features/cards/catalog/brands.json            Brand[] ordinato per brandName
 *   src/features/cards/catalog/brands.sources.json    fonte di ogni campo, per brand
 *   src/features/cards/catalog/brandLogos.generated.ts mappa brandId → asset del logo
 *   src/features/cards/catalog/REPORT.md              conteggi e brand da verificare
 *   assets/brands/<brandId>.svg|png|jpg               loghi
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { optimize } from 'svgo';

const ROOT = path.resolve(import.meta.dirname, '..');
const CACHE_DIR = path.join(ROOT, 'scripts', '.cache');
const CATALOG_DIR = path.join(ROOT, 'src', 'features', 'cards', 'catalog');
const ASSETS_DIR = path.join(ROOT, 'assets', 'brands');
const SEED_FILE = path.join(ROOT, 'scripts', 'brands', 'seed.json');

const NSI_URL = 'https://cdn.jsdelivr.net/npm/name-suggestion-index@latest/dist/nsi.min.json';
const WIKIDATA_API = 'https://www.wikidata.org/w/api.php';
const COMMONS_API = 'https://commons.wikimedia.org/w/api.php';
/**
 * La policy di Wikimedia chiede uno User-Agent con un contatto (URL o email):
 * senza, upload.wikimedia.org risponde 429. Il contatto si passa con BRANDS_UA_CONTACT
 * (in .env, mai committato); lo script non ne inventa uno.
 */
const UA_CONTACT = process.env.BRANDS_UA_CONTACT?.trim();
const USER_AGENT = `brand-catalog-build-script/1.0${UA_CONTACT ? ` (${UA_CONTACT})` : ''}`;
/** Oltre questa attesa (Retry-After) si smette di scaricare loghi per questa esecuzione. */
const MAX_RETRY_WAIT_MS = 60_000;
let logoDownloadsBlocked = false;

const REFRESH = process.argv.includes('--refresh');
const MAX_SVG_BYTES = 300_000;
const MAX_RASTER_BYTES = 1_000_000;

/** Categorie del name-suggestion-index pertinenti per carte fedeltà, gift card e raccolte punti. */
const NSI_CATEGORY_ALLOW = [
  /^brands\/shop\//,
  /^brands\/amenity\/(fuel|fast_food|restaurant|cafe|cinema|pharmacy|ice_cream)$/,
  /^brands\/leisure\/fitness_centre$/,
];
const NSI_SHOP_DENY =
  /^brands\/shop\/(bookmaker|tool_hire|money_lender|pawnbroker|lottery|funeral_directors|car_repair|tyres|vacant)$/;

type Brand = { brandId: string; brandName: string; color: string; logo: string };

type FieldSource = { source: string; detail?: string; verify?: boolean };
type BrandSources = {
  brandId: string;
  wikidata: string | null;
  origin: FieldSource;
  color: FieldSource;
  logo: FieldSource & { license?: string; author?: string };
  website: string | null;
};

type Candidate = {
  name: string;
  wikidata: string | null;
  category: string;
  origin: FieldSource;
};

type WikidataInfo = { logoFile: string | null; color: string | null; website: string | null };

// ---------------------------------------------------------------- utilità

function log(message: string): void {
  process.stdout.write(`${message}\n`);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/&/g, ' e ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeName(value: string): string {
  return slugify(value).replace(/-/g, '');
}

async function cached(key: string, load: () => Promise<string>): Promise<string> {
  const file = path.join(CACHE_DIR, `${createHash('sha1').update(key).digest('hex')}.cache`);
  if (!REFRESH && existsSync(file)) return readFile(file, 'utf8');
  const value = await load();
  await mkdir(CACHE_DIR, { recursive: true });
  await writeFile(file, value);
  return value;
}

/** Attesa prima di riprovare dopo un 429 o un 503: rispetta Retry-After, altrimenti backoff. */
function retryDelay(response: Response, attempt: number): number {
  const header = Number(response.headers.get('retry-after'));
  return Number.isFinite(header) && header > 0 ? header * 1000 : 5000 * attempt;
}

const MAX_ATTEMPTS = 8;

/** Come cached(), ma un risultato vuoto (download fallito) non viene salvato: si riprova la volta dopo. */
async function cachedUnlessEmpty(key: string, load: () => Promise<string>): Promise<string> {
  const file = path.join(CACHE_DIR, `${createHash('sha1').update(key).digest('hex')}.cache`);
  if (!REFRESH && existsSync(file)) return readFile(file, 'utf8');
  const value = await load();
  if (value) {
    await mkdir(CACHE_DIR, { recursive: true });
    await writeFile(file, value);
  }
  return value;
}

async function fetchText(url: string, attempt = 1): Promise<string> {
  const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if ((response.status === 429 || response.status === 503) && attempt < MAX_ATTEMPTS) {
    await sleep(retryDelay(response, attempt));
    return fetchText(url, attempt + 1);
  }
  if (!response.ok) throw new Error(`HTTP ${response.status} su ${url}`);
  return response.text();
}

async function fetchBinary(
  url: string,
  attempt = 1,
): Promise<{ bytes: Buffer; mime: string } | null> {
  const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (response.status === 429 && retryDelay(response, attempt) > MAX_RETRY_WAIT_MS) {
    // Bloccati per minuti: si chiude il catalogo senza i loghi mancanti; la cache riprende da qui.
    logoDownloadsBlocked = true;
    log(
      `! ${new URL(url).host} chiede di attendere ${response.headers.get('retry-after')} s: loghi rimanenti saltati`,
    );
    return null;
  }
  if ((response.status === 429 || response.status === 503) && attempt < MAX_ATTEMPTS) {
    await sleep(retryDelay(response, attempt));
    return fetchBinary(url, attempt + 1);
  }
  if (!response.ok) return null;
  const mime = (response.headers.get('content-type') ?? '').split(';')[0]?.trim() ?? '';
  return { bytes: Buffer.from(await response.arrayBuffer()), mime };
}

async function cachedJson<T>(url: string): Promise<T> {
  const text = await cached(url, async () => {
    await sleep(1000); // cortesia verso le API pubbliche (limiti di Wikimedia)
    return fetchText(url);
  });
  return JSON.parse(text) as T;
}

function chunk<T>(items: readonly T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

// ---------------------------------------------------------------- colori

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a: string, b: string): number {
  const [l1, l2] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (l1 + 0.05) / (l2 + 0.05);
}

function normalizeHex(value: string): string | null {
  const v = value.trim().replace(/^#/, '');
  if (/^[0-9a-f]{6}$/i.test(v)) return `#${v.toUpperCase()}`;
  if (/^[0-9a-f]{3}$/i.test(v))
    return `#${v
      .split('')
      .map((c) => c + c)
      .join('')
      .toUpperCase()}`;
  return null;
}

/** Colore dominante "di marca" in un SVG: il più frequente escludendo bianchi, neri e grigi. */
function dominantSvgColor(svg: string): string | null {
  const counts = new Map<string, number>();
  const add = (hex: string | null) => {
    if (!hex) return;
    const [r, g, b] = hexToRgb(hex);
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    if (max - min < 30) return; // grigi, bianco e nero
    counts.set(hex, (counts.get(hex) ?? 0) + 1);
  };
  for (const m of svg.matchAll(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g))
    add(normalizeHex(m[1] ?? ''));
  for (const m of svg.matchAll(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/g)) {
    const hex = [m[1], m[2], m[3]].map((c) => Number(c).toString(16).padStart(2, '0')).join('');
    add(normalizeHex(hex));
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

/** Ultimo ripiego: colore stabile derivato dal nome, sempre da verificare. */
const FALLBACK_PALETTE = [
  '#1F5BE6',
  '#0F766E',
  '#B42318',
  '#7C3AED',
  '#C2410C',
  '#047857',
  '#BE185D',
  '#334155',
];
function fallbackColor(brandId: string): string {
  const n = parseInt(createHash('sha1').update(brandId).digest('hex').slice(0, 8), 16);
  return FALLBACK_PALETTE[n % FALLBACK_PALETTE.length] ?? '#334155';
}

// ---------------------------------------------------------------- fonti

type NsiItem = {
  displayName: string;
  locationSet?: { include?: string[] };
  tags: Record<string, string>;
};
type NsiFile = { nsi: Record<string, { items: NsiItem[] }> };

async function loadNsi(): Promise<NsiFile> {
  log('· name-suggestion-index');
  return JSON.parse(await cached(NSI_URL, () => fetchText(NSI_URL))) as NsiFile;
}

function nsiCandidates(nsi: NsiFile): Candidate[] {
  const out: Candidate[] = [];
  for (const [category, { items }] of Object.entries(nsi.nsi)) {
    if (!NSI_CATEGORY_ALLOW.some((re) => re.test(category)) || NSI_SHOP_DENY.test(category))
      continue;
    for (const item of items) {
      if (!item.locationSet?.include?.includes('it')) continue;
      const qid = item.tags['brand:wikidata'] ?? null;
      out.push({
        name: item.tags.brand ?? item.displayName,
        wikidata: qid,
        category,
        origin: { source: 'name-suggestion-index', detail: category },
      });
    }
  }
  return out;
}

async function searchWikidata(name: string): Promise<string | null> {
  const url = `${WIKIDATA_API}?action=wbsearchentities&format=json&language=it&uselang=it&type=item&limit=1&search=${encodeURIComponent(name)}`;
  const data = await cachedJson<{ search?: { id: string }[] }>(url);
  return data.search?.[0]?.id ?? null;
}

async function seedCandidates(nsi: NsiFile): Promise<Candidate[]> {
  const seed = JSON.parse(await readFile(SEED_FILE, 'utf8')) as {
    categories: Record<string, string[]>;
  };
  // Indice per nome su tutto l'NSI (anche brand internazionali senza 'it').
  const byName = new Map<string, NsiItem>();
  for (const [category, { items }] of Object.entries(nsi.nsi)) {
    if (!category.startsWith('brands/')) continue;
    for (const item of items) {
      const key = normalizeName(item.tags.brand ?? item.displayName);
      if (item.tags['brand:wikidata'] && !byName.has(key)) byName.set(key, item);
    }
  }
  const out: Candidate[] = [];
  for (const [category, names] of Object.entries(seed.categories)) {
    for (const name of names) {
      const hit = byName.get(normalizeName(name));
      if (hit) {
        out.push({
          name,
          wikidata: hit.tags['brand:wikidata'] ?? null,
          category: `seed/${category}`,
          origin: { source: 'seed+name-suggestion-index', detail: category },
        });
        continue;
      }
      const qid = await searchWikidata(name);
      out.push({
        name,
        wikidata: qid,
        category: `seed/${category}`,
        origin: { source: 'seed+wikidata-search', detail: category, verify: true },
      });
    }
  }
  return out;
}

type Claim = {
  rank?: string;
  mainsnak?: { datavalue?: { value?: unknown } };
  qualifiers?: Record<string, unknown>;
};
type Entity = { claims?: Record<string, Claim[]>; labels?: Record<string, { value: string }> };

function bestClaimValue(claims: Claim[] | undefined): string | null {
  if (!claims?.length) return null;
  const current = claims.filter((c) => c.rank !== 'deprecated' && !c.qualifiers?.P582);
  const pick = current.find((c) => c.rank === 'preferred') ?? current[0];
  const value = pick?.mainsnak?.datavalue?.value;
  return typeof value === 'string' ? value : null;
}

async function loadWikidata(
  qids: string[],
): Promise<Map<string, WikidataInfo & { label: string | null }>> {
  log(`· Wikidata (${qids.length} entità)`);
  const out = new Map<string, WikidataInfo & { label: string | null }>();
  for (const ids of chunk([...qids].sort(), 50)) {
    const url = `${WIKIDATA_API}?action=wbgetentities&format=json&props=claims|labels&languages=it|en&ids=${ids.join('|')}`;
    const data = await cachedJson<{ entities?: Record<string, Entity> }>(url);
    for (const [id, entity] of Object.entries(data.entities ?? {})) {
      const color = bestClaimValue(entity.claims?.P465);
      out.set(id, {
        logoFile: bestClaimValue(entity.claims?.P154),
        color: color ? normalizeHex(color) : null,
        website: bestClaimValue(entity.claims?.P856),
        label: entity.labels?.it?.value ?? entity.labels?.en?.value ?? null,
      });
    }
  }
  return out;
}

type CommonsInfo = { url: string; mime: string; license: string | null; author: string | null };

async function loadCommons(files: string[]): Promise<Map<string, CommonsInfo>> {
  log(`· Wikimedia Commons (${files.length} file)`);
  const out = new Map<string, CommonsInfo>();
  for (const group of chunk([...files].sort(), 40)) {
    const titles = group.map((f) => `File:${f}`).join('|');
    const url = `${COMMONS_API}?action=query&format=json&prop=imageinfo&iiprop=url|mime|extmetadata&iiextmetadatafilter=LicenseShortName|Artist&titles=${encodeURIComponent(titles)}`;
    const data = await cachedJson<{
      query?: {
        normalized?: { from: string; to: string }[];
        pages?: Record<
          string,
          {
            title: string;
            imageinfo?: {
              url: string;
              mime: string;
              extmetadata?: Record<string, { value: string }>;
            }[];
          }
        >;
      };
    }>(url);
    const renamed = new Map((data.query?.normalized ?? []).map((n) => [n.to, n.from]));
    for (const page of Object.values(data.query?.pages ?? {})) {
      const info = page.imageinfo?.[0];
      if (!info) continue;
      const original = (renamed.get(page.title) ?? page.title).replace(/^File:/, '');
      const strip = (html: string | undefined) =>
        html ? html.replace(/<[^>]+>/g, '').trim() : null;
      out.set(original, {
        url: info.url,
        mime: info.mime,
        license: strip(info.extmetadata?.LicenseShortName?.value),
        author: strip(info.extmetadata?.Artist?.value),
      });
    }
  }
  return out;
}

// ---------------------------------------------------------------- loghi

type LogoResult = {
  file: string;
  ext: string;
  bytes: Buffer;
  source: FieldSource & { license?: string; author?: string };
};

function optimizeSvg(svg: string): string | null {
  if (/<script\b/i.test(svg) || /\son\w+\s*=/i.test(svg)) return null; // niente SVG con script
  const result = optimize(svg, {
    multipass: true,
    plugins: ['preset-default', 'removeDimensions', 'removeScripts'],
  });
  return result.data;
}

async function downloadLogo(
  brandId: string,
  commons: CommonsInfo | undefined,
  fileName: string | null,
  website: string | null,
): Promise<LogoResult | null> {
  if (commons && fileName) {
    const raw = logoDownloadsBlocked
      ? ''
      : await cachedUnlessEmpty(`logo:${commons.url}`, async () => {
          await sleep(1000);
          const res = await fetchBinary(commons.url);
          return res ? res.bytes.toString('base64') : '';
        });
    if (raw) {
      const bytes = Buffer.from(raw, 'base64');
      const source = {
        source: 'wikimedia-commons',
        detail: `File:${fileName}`,
        license: commons.license ?? undefined,
        author: commons.author ?? undefined,
      };
      if (commons.mime === 'image/svg+xml') {
        const svg = optimizeSvg(bytes.toString('utf8'));
        if (svg && Buffer.byteLength(svg) <= MAX_SVG_BYTES) {
          return { file: `${brandId}.svg`, ext: 'svg', bytes: Buffer.from(svg), source };
        }
      } else if (
        (commons.mime === 'image/png' || commons.mime === 'image/jpeg') &&
        bytes.length <= MAX_RASTER_BYTES
      ) {
        const ext = commons.mime === 'image/png' ? 'png' : 'jpg';
        return { file: `${brandId}.${ext}`, ext, bytes, source: { ...source, verify: true } };
      }
    }
  }
  const domain = website ? new URL(website).hostname.replace(/^www\./, '') : null;
  if (domain && process.env.LOGO_DEV_TOKEN) {
    const res = await fetchBinary(
      `https://img.logo.dev/${domain}?token=${process.env.LOGO_DEV_TOKEN}&size=512&format=png`,
    );
    if (res && res.mime === 'image/png') {
      return {
        file: `${brandId}.png`,
        ext: 'png',
        bytes: res.bytes,
        source: { source: 'logo.dev', detail: domain },
      };
    }
  }
  if (domain && process.env.BRANDFETCH_CLIENT_ID) {
    const res = await fetchBinary(
      `https://cdn.brandfetch.io/${domain}/w/512/h/512/logo?c=${process.env.BRANDFETCH_CLIENT_ID}`,
    );
    if (res && (res.mime === 'image/png' || res.mime === 'image/svg+xml')) {
      const ext = res.mime === 'image/png' ? 'png' : 'svg';
      return {
        file: `${brandId}.${ext}`,
        ext,
        bytes: res.bytes,
        source: { source: 'brandfetch', detail: domain },
      };
    }
  }
  return null;
}

// ---------------------------------------------------------------- output

async function writeIfChanged(file: string, content: string | Buffer): Promise<boolean> {
  if (existsSync(file)) {
    const current = await readFile(file);
    if (Buffer.compare(current, Buffer.isBuffer(content) ? content : Buffer.from(content)) === 0)
      return false;
  }
  await writeFile(file, content);
  return true;
}

function generatedLogosModule(brands: Brand[]): string {
  const lines = brands
    .filter((b) => b.logo)
    .map((b) => `  '${b.brandId}': require('../../../../assets/${b.logo}'),`);
  return [
    '// File generato da scripts/build-brands.ts: non modificarlo a mano.',
    '// Metro richiede require() statici per includere gli asset nel bundle.',
    'export const BRAND_LOGOS: Record<string, number> = {',
    ...lines,
    '};',
    '',
  ].join('\n');
}

// ---------------------------------------------------------------- main

async function main(): Promise<void> {
  const nsi = await loadNsi();
  const candidates = [...nsiCandidates(nsi), ...(await seedCandidates(nsi))];

  // Deduplica: per ID Wikidata, altrimenti per nome normalizzato. La prima occorrenza vince
  // (prima l'NSI italiano, poi il seed).
  const unique = new Map<string, Candidate>();
  for (const c of candidates) {
    const key = c.wikidata ?? `name:${normalizeName(c.name)}`;
    if (!unique.has(key)) unique.set(key, c);
  }
  log(`· candidati: ${candidates.length}, unici: ${unique.size}`);

  const wikidata = await loadWikidata(
    [...unique.values()].flatMap((c) => (c.wikidata ? [c.wikidata] : [])),
  );
  const logoFiles = [
    ...new Set([...wikidata.values()].flatMap((w) => (w.logoFile ? [w.logoFile] : []))),
  ];
  const commons = await loadCommons(logoFiles);

  const brands: Brand[] = [];
  const sources: BrandSources[] = [];
  const usedIds = new Set<string>();

  const ordered = [...unique.values()].sort(
    (a, b) =>
      a.name.localeCompare(b.name, 'it') || (a.wikidata ?? '').localeCompare(b.wikidata ?? ''),
  );
  log(`· loghi e colori (${ordered.length} brand)`);
  await mkdir(ASSETS_DIR, { recursive: true });
  const writtenAssets = new Set<string>();

  for (const c of ordered) {
    let brandId = slugify(c.name) || 'brand';
    if (usedIds.has(brandId))
      brandId = `${brandId}-${(c.wikidata ?? createHash('sha1').update(c.name).digest('hex').slice(0, 6)).toLowerCase()}`;
    usedIds.add(brandId);

    const info = c.wikidata ? wikidata.get(c.wikidata) : undefined;
    const logo = await downloadLogo(
      brandId,
      info?.logoFile ? commons.get(info.logoFile) : undefined,
      info?.logoFile ?? null,
      info?.website ?? null,
    );

    let color: string;
    let colorSource: FieldSource;
    const fromLogo = logo?.ext === 'svg' ? dominantSvgColor(logo.bytes.toString('utf8')) : null;
    if (info?.color) {
      color = info.color;
      colorSource = { source: 'wikidata', detail: 'P465' };
    } else if (fromLogo) {
      color = fromLogo;
      colorSource = { source: 'estimated-from-logo', verify: true };
    } else {
      color = fallbackColor(brandId);
      colorSource = { source: 'fallback-palette', verify: true };
    }

    if (logo) {
      await writeIfChanged(path.join(ASSETS_DIR, logo.file), logo.bytes);
      writtenAssets.add(logo.file);
    }
    brands.push({ brandId, brandName: c.name, color, logo: logo ? `brands/${logo.file}` : '' });
    sources.push({
      brandId,
      wikidata: c.wikidata,
      origin: c.origin,
      color: colorSource,
      logo: logo ? logo.source : { source: 'missing', verify: true },
      website: info?.website ?? null,
    });
  }

  // Rimuove i loghi di brand non più presenti (solo file gestiti da questo script).
  // Non a esecuzione incompleta: un logo solo non riscaricato non va cancellato.
  for (const file of logoDownloadsBlocked ? [] : await readdir(ASSETS_DIR)) {
    if (/\.(svg|png|jpg)$/.test(file) && !writtenAssets.has(file))
      await rm(path.join(ASSETS_DIR, file));
  }

  brands.sort(
    (a, b) => a.brandName.localeCompare(b.brandName, 'it') || a.brandId.localeCompare(b.brandId),
  );
  const order = new Map(brands.map((b, i) => [b.brandId, i]));
  sources.sort((a, b) => (order.get(a.brandId) ?? 0) - (order.get(b.brandId) ?? 0));

  await mkdir(CATALOG_DIR, { recursive: true });
  await writeIfChanged(
    path.join(CATALOG_DIR, 'brands.json'),
    `${JSON.stringify(brands, null, 2)}\n`,
  );
  await writeIfChanged(
    path.join(CATALOG_DIR, 'brands.sources.json'),
    `${JSON.stringify(sources, null, 2)}\n`,
  );
  await writeIfChanged(
    path.join(CATALOG_DIR, 'brandLogos.generated.ts'),
    generatedLogosModule(brands),
  );

  // Report
  const withLogo = brands.filter((b) => b.logo);
  const vector = withLogo.filter((b) => b.logo.endsWith('.svg'));
  const raster = withLogo.filter((b) => !b.logo.endsWith('.svg'));
  const missingLogo = brands.filter((b) => !b.logo);
  const estimated = sources.filter((s) => s.color.source !== 'wikidata');
  const lowContrast = brands.filter(
    (b) => Math.max(contrastRatio(b.color, '#FFFFFF'), contrastRatio(b.color, '#111827')) < 4.5,
  );
  const toVerifyOrigin = sources.filter((s) => s.origin.verify);
  const pct = (n: number) => `${((n / brands.length) * 100).toFixed(1)}%`;
  const list = (items: string[]) =>
    items.length ? items.map((i) => `- ${i}`).join('\n') : '- nessuno';
  const nameOf = (id: string) => brands[order.get(id) ?? 0]?.brandName ?? id;

  const report = `# Report catalogo brand

Generato da \`scripts/build-brands.ts\`. Non modificarlo a mano.

| Metrica | Valore |
| --- | --- |
| Brand | ${brands.length} |
| Con logo | ${withLogo.length} (${pct(withLogo.length)}) |
| Logo vettoriale (SVG) | ${vector.length} (${pct(vector.length)}) |
| Logo raster (PNG/JPG, non ridimensionato) | ${raster.length} |
| Senza logo | ${missingLogo.length} |
| Colore da Wikidata | ${brands.length - estimated.length} |
| Colore stimato (da verificare) | ${estimated.length} |
| Contrasto < 4.5:1 sia con bianco sia con #111827 | ${lowContrast.length} |
| Brand del seed trovati con ricerca per nome (da verificare) | ${toVerifyOrigin.length} |
${logoDownloadsBlocked ? '\n> Esecuzione incompleta: Wikimedia ha limitato i download (HTTP 429). Rilanciare lo script con `BRANDS_UA_CONTACT` impostato: la cache riprende da dove si è fermato.\n' : ''}
## Brand senza logo
${list(missingLogo.map((b) => `${b.brandName} (\`${b.brandId}\`)`))}

## Loghi raster da sostituire con SVG o PNG 512×512
${list(raster.map((b) => `${b.brandName} (\`${b.logo}\`)`))}

## Colori stimati
${list(estimated.map((s) => `${nameOf(s.brandId)}: ${brands[order.get(s.brandId) ?? 0]?.color} (${s.color.source})`))}

## Brand del seed da verificare (ID Wikidata trovato con ricerca per nome)
${list(toVerifyOrigin.map((s) => `${nameOf(s.brandId)}: ${s.wikidata ?? 'nessun ID'}`))}
`;
  await writeIfChanged(path.join(CATALOG_DIR, 'REPORT.md'), report);

  if (!UA_CONTACT)
    log('! BRANDS_UA_CONTACT non impostato: Wikimedia può rifiutare i download dei loghi');
  log(
    `✓ ${brands.length} brand · logo ${withLogo.length} (SVG ${vector.length}) · colori stimati ${estimated.length}`,
  );
}

main().catch((error: unknown) => {
  process.stderr.write(`Errore: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
