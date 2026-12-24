/**
 * Costruisce il catalogo dei brand (issue #4).
 *
 *   npm run brands:build             # usa la cache se presente
 *   npm run brands:build -- --refresh  # riscarica tutte le fonti
 *   npm run brands:build -- --reset-ids  # SOLO prima della prima pubblicazione: riassegna gli id
 *
 * Gli id pubblicati sono chiavi delle carte salvate dagli utenti: lo script li riprende sempre
 * (per ID Wikidata o per nome) e non li rimuove mai. Un brand uscito dalle fonti resta nel
 * catalogo, marcato "retained" in brands.sources.json.
 *
 * Fonti, in ordine: name-suggestion-index (brand presenti in Italia + lista seed),
 * Wikidata (P154 logo, P465 colore, P856 sito), Wikimedia Commons (file del logo e licenza).
 * Brandfetch Brand API (BRANDFETCH_API_KEY), se la chiave è definita: colore di marca e logo
 * (dopo gli SVG di Commons, prima dei PNG). Senza colore dichiarato, il colore si misura sui pixel
 * del logo o dell'icona del sito (serve ImageMagick). Fallback facoltativi per i loghi mancanti:
 * LOGO_DEV_TOKEN (Logo.dev) e BRANDFETCH_CLIENT_ID (CDN di Brandfetch). Le chiavi non vanno mai
 * committate.
 *
 * Output (deterministico: rieseguendo con gli stessi dati i file non cambiano):
 *   src/features/cards/catalog/brands.json            Brand[] ordinato per brandName
 *   src/features/cards/catalog/brands.sources.json    fonte di ogni campo, per brand
 *   src/features/cards/catalog/brandLogos.generated.ts mappa brandId → asset del logo
 *   src/features/cards/catalog/REPORT.md              conteggi e brand da verificare
 *   assets/brands/<brandId>.svg|png|jpg               loghi
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { optimize } from 'svgo';

import {
  assignBrandIds,
  type BrandfetchBrand,
  brandfetchLogoCandidates,
  dominantPixelColor,
  dominantSvgColor,
  hexToRgb,
  isSafeSvg,
  normalizeHex,
  normalizeName,
  pickBrandfetchColor,
  PIXEL_SAMPLE_SIZE,
  type PublishedIds,
  siteIconUrls,
} from './brands/lib.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const CACHE_DIR = path.join(ROOT, 'scripts', '.cache');
const CATALOG_DIR = path.join(ROOT, 'src', 'features', 'cards', 'catalog');
const ASSETS_DIR = path.join(ROOT, 'assets', 'brands');
const SEED_FILE = path.join(ROOT, 'scripts', 'brands', 'seed.json');
const OVERRIDES_FILE = path.join(ROOT, 'scripts', 'brands', 'overrides.json');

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
/** Host che hanno imposto attese lunghe: per questa esecuzione non si interrogano più. */
const blockedHosts = new Set<string>();
/** Vero se almeno un logo non è stato scaricato per un errore temporaneo: non si cancella nulla. */
let incompleteRun = false;

const REFRESH = process.argv.includes('--refresh');
const RESET_IDS = process.argv.includes('--reset-ids');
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
  const host = new URL(url).host;
  if (blockedHosts.has(host)) return null;
  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(30_000),
  });
  if (response.status === 429 && retryDelay(response, attempt) > MAX_RETRY_WAIT_MS) {
    // Bloccati per minuti: si chiude il catalogo senza i loghi di questo host; la cache riprende.
    blockedHosts.add(host);
    log(`! ${host} chiede di attendere ${response.headers.get('retry-after')} s: loghi saltati`);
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

/** Il primo comando disponibile tra quelli indicati, oppure null. */
function findCommand(names: string[], versionFlag: string): string | null {
  for (const name of names) {
    try {
      execFileSync(name, [versionFlag], { stdio: 'ignore' });
      return name;
    } catch {
      // non installato: si prova il successivo
    }
  }
  return null;
}

/**
 * Strumenti facoltativi per misurare il colore sui pixel: ImageMagick (PNG, JPEG, ICO, SVG) e
 * rsvg-convert (SVG più fedele). Senza ImageMagick si ripiega sul conteggio dei colori nell'SVG.
 */
const IMAGEMAGICK = findCommand(['magick', 'convert'], '-version');
const RSVG = findCommand(['rsvg-convert'], '--version');

const IMAGE_FORMATS: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpeg',
  'image/svg+xml': 'svg',
  'image/x-icon': 'ico',
  'image/vnd.microsoft.icon': 'ico',
  'image/gif': 'gif',
  'image/webp': 'webp',
};

/** Riconosce il formato dai primi byte: i server non sempre dichiarano il mime giusto. */
function sniffFormat(bytes: Buffer, mime: string): string | null {
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return 'png';
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return 'jpeg';
  if (bytes.readUInt32BE(0) === 0x00000100) return 'ico';
  if (
    /^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*<svg\b/i.test(
      bytes.subarray(0, 2048).toString('utf8'),
    )
  )
    return 'svg';
  return IMAGE_FORMATS[mime] ?? null;
}

/** Colore dominante misurato sui pixel dell'immagine; null senza ImageMagick o se illeggibile. */
function imageColor(bytes: Buffer, mime: string): string | null {
  if (!IMAGEMAGICK || bytes.length < 4) return null;
  let format = sniffFormat(bytes, mime);
  if (!format) return null;
  try {
    let input = bytes;
    if (format === 'svg') {
      if (!isSafeSvg(bytes.toString('utf8'))) return null;
      if (RSVG) {
        input = execFileSync(RSVG, ['-w', '256', '-h', '256', '--keep-aspect-ratio'], {
          input: bytes,
          maxBuffer: 16 * 1024 * 1024,
        });
        format = 'png';
      }
    }
    const size = `${PIXEL_SAMPLE_SIZE}x${PIXEL_SAMPLE_SIZE}`;
    const rgba = execFileSync(
      IMAGEMAGICK,
      ['-background', 'none', `${format}:-[0]`, '-resize', `${size}!`, '-depth', '8', 'rgba:-'],
      { input, maxBuffer: 16 * 1024 * 1024, stdio: ['pipe', 'pipe', 'ignore'] },
    );
    return dominantPixelColor(new Uint8Array(rgba));
  } catch {
    return null;
  }
}

/** Colore dal logo: misurato sui pixel se possibile, altrimenti dal testo dell'SVG. */
function logoColor(logo: LogoResult): { color: string; method: string } | null {
  const mime =
    logo.ext === 'svg' ? 'image/svg+xml' : logo.ext === 'png' ? 'image/png' : 'image/jpeg';
  const fromPixels = imageColor(logo.bytes, mime);
  if (fromPixels) return { color: fromPixels, method: 'pixel' };
  const fromSvg = logo.ext === 'svg' ? dominantSvgColor(logo.bytes.toString('utf8')) : null;
  return fromSvg ? { color: fromSvg, method: 'svg-fill' } : null;
}

/** Correzioni manuali (scripts/brands/overrides.json): colori e loghi Brandfetch da scartare. */
type Overrides = { colors: Map<string, string>; rejectedBrandfetchLogos: Set<string> };

async function loadOverrides(): Promise<Overrides> {
  const out: Overrides = { colors: new Map(), rejectedBrandfetchLogos: new Set() };
  if (!existsSync(OVERRIDES_FILE)) return out;
  const raw = JSON.parse(await readFile(OVERRIDES_FILE, 'utf8')) as {
    colors?: Record<string, string>;
    rejectedBrandfetchLogos?: Record<string, string>;
  };
  for (const [brandId, value] of Object.entries(raw.colors ?? {})) {
    const hex = normalizeHex(value);
    if (!hex) throw new Error(`overrides.json: colore non valido per ${brandId}: ${value}`);
    out.colors.set(brandId, hex);
  }
  for (const brandId of Object.keys(raw.rejectedBrandfetchLogos ?? {}))
    out.rejectedBrandfetchLogos.add(brandId);
  return out;
}

/**
 * Colore dal sito del brand: l'icona più grande dichiarata nella home (apple-touch-icon,
 * favicon), quasi sempre nel colore di marca. Null se il sito non risponde o l'icona è neutra.
 */
async function websiteColor(website: string): Promise<{ color: string; detail: string } | null> {
  if (!IMAGEMAGICK) return null;
  let html: string;
  try {
    html = await cachedUnlessEmpty(`site:${website}`, async () => {
      await sleep(500);
      try {
        const response = await fetch(website, {
          headers: { 'User-Agent': USER_AGENT },
          redirect: 'follow',
          signal: AbortSignal.timeout(15_000),
        });
        return response.ok ? (await response.text()).slice(0, 500_000) : '';
      } catch {
        return '';
      }
    });
  } catch {
    return null;
  }
  const urls = siteIconUrls(html, website).slice(0, 4);
  for (const url of urls) {
    const res = await cachedImage(`icon:${url}`, url).catch(() => null);
    if (!res || res.bytes.length > MAX_RASTER_BYTES) continue;
    const color = imageColor(res.bytes, res.mime);
    if (color && !isNeutral(color)) return { color, detail: url };
  }
  return null;
}

/** Grigio, nero o bianco: da un'icona del sito non dice nulla sul brand. */
function isNeutral(hex: string): boolean {
  const [r, g, b] = hexToRgb(hex);
  return Math.max(r, g, b) - Math.min(r, g, b) < 48;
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

async function seedCandidates(nsi: NsiFile, italian: Candidate[]): Promise<Candidate[]> {
  const seed = JSON.parse(await readFile(SEED_FILE, 'utf8')) as {
    categories: Record<string, string[]>;
  };
  // Indice per nome su tutto l'NSI (anche brand internazionali senza 'it'), preferendo
  // le voci presenti in Italia: lo stesso nome può indicare brand diversi in paesi diversi.
  const byName = new Map<string, NsiItem>();
  const isItalian = (item: NsiItem) => item.locationSet?.include?.includes('it') ?? false;
  for (const [category, { items }] of Object.entries(nsi.nsi)) {
    if (!category.startsWith('brands/')) continue;
    for (const item of items) {
      if (!item.tags['brand:wikidata']) continue;
      const key = normalizeName(item.tags.brand ?? item.displayName);
      const current = byName.get(key);
      if (!current || (!isItalian(current) && isItalian(item))) byName.set(key, item);
    }
  }
  const italianNames = new Set(italian.map((c) => normalizeName(c.name)));
  const out: Candidate[] = [];
  for (const [category, names] of Object.entries(seed.categories)) {
    for (const name of names) {
      // Già presente tra i brand italiani dell'NSI: non si aggiunge un omonimo.
      if (italianNames.has(normalizeName(name))) continue;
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

// ---------------------------------------------------------------- Brandfetch

const BRANDFETCH_API_KEY = process.env.BRANDFETCH_API_KEY?.trim();
/** Chiave rifiutata o quota esaurita: per questa esecuzione non si chiama più l'API. */
let brandfetchStopped = false;

function siteDomain(website: string | null): string | null {
  if (!website) return null;
  try {
    return new URL(website).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return null;
  }
}

/**
 * Scheda del brand su Brandfetch (con cache per dominio, mai per chiave). Un brand assente (404)
 * si mette in cache come vuoto, per non consumare quota a ogni esecuzione.
 */
async function loadBrandfetch(domain: string | null): Promise<BrandfetchBrand | null> {
  if (!domain || !BRANDFETCH_API_KEY) return null;
  const raw = await cachedUnlessEmpty(`brandfetch-api:v2:${domain}`, async () => {
    if (brandfetchStopped) return '';
    await sleep(300);
    let response: Response;
    try {
      response = await fetch(`https://api.brandfetch.io/v2/brands/${encodeURIComponent(domain)}`, {
        headers: { Authorization: `Bearer ${BRANDFETCH_API_KEY}`, 'User-Agent': USER_AGENT },
        signal: AbortSignal.timeout(30_000),
      });
    } catch {
      return '';
    }
    if (response.status === 404) return '{}';
    if (response.status === 401 || response.status === 403 || response.status === 429) {
      brandfetchStopped = true;
      incompleteRun = true;
      log(
        `! Brandfetch risponde ${response.status}: chiave non valida o quota esaurita, API sospesa`,
      );
      return '';
    }
    return response.ok ? response.text() : '';
  });
  if (!raw) return null;
  const brand = JSON.parse(raw) as BrandfetchBrand;
  return brand.isNsfw ? null : brand;
}

/** Primo logo di Brandfetch scaricabile e utilizzabile (SVG sicuro o PNG/JPEG entro i limiti). */
async function brandfetchLogo(
  brandId: string,
  domain: string,
  brand: BrandfetchBrand,
): Promise<LogoResult | null> {
  for (const candidate of brandfetchLogoCandidates(brand).slice(0, 3)) {
    const res = await cachedImage(`img:${candidate.src}`, candidate.src).catch(() => null);
    if (!res) continue;
    const mime = { svg: 'image/svg+xml', png: 'image/png', jpeg: 'image/jpeg' }[candidate.format];
    const logo = toLogo(brandId, res.bytes, mime, {
      source: 'brandfetch',
      detail: `${domain} (${candidate.type}, ${candidate.format})`,
      verify: true,
    });
    if (logo) return logo;
  }
  return null;
}

// ---------------------------------------------------------------- loghi

type LogoResult = {
  file: string;
  ext: string;
  bytes: Buffer;
  source: FieldSource & { license?: string; author?: string };
};

/** SVG sicuro e ottimizzato entro MAX_SVG_BYTES, oppure null. Controllo prima e dopo svgo. */
function optimizeSvg(svg: string): string | null {
  if (!isSafeSvg(svg)) return null;
  const result = optimize(svg, {
    multipass: true,
    plugins: ['preset-default', 'removeDimensions', 'removeScripts'],
  });
  return isSafeSvg(result.data) && Buffer.byteLength(result.data) <= MAX_SVG_BYTES
    ? result.data
    : null;
}

/** Logo da una risposta binaria: SVG ripulito o PNG/JPEG entro MAX_RASTER_BYTES. */
function toLogo(
  brandId: string,
  bytes: Buffer,
  mime: string,
  source: LogoResult['source'],
): LogoResult | null {
  if (mime === 'image/svg+xml') {
    const svg = optimizeSvg(bytes.toString('utf8'));
    return svg ? { file: `${brandId}.svg`, ext: 'svg', bytes: Buffer.from(svg), source } : null;
  }
  if ((mime === 'image/png' || mime === 'image/jpeg') && bytes.length <= MAX_RASTER_BYTES) {
    const ext = mime === 'image/png' ? 'png' : 'jpg';
    return { file: `${brandId}.${ext}`, ext, bytes, source };
  }
  return null;
}

/** Scarica (con cache per chiave, mai per URL con token) un'immagine: mime e byte, o null. */
async function cachedImage(
  key: string,
  url: string,
): Promise<{ bytes: Buffer; mime: string } | null> {
  const raw = await cachedUnlessEmpty(key, async () => {
    await sleep(1000);
    const res = await fetchBinary(url);
    return res ? JSON.stringify({ mime: res.mime, data: res.bytes.toString('base64') }) : '';
  });
  if (!raw) return null;
  const parsed = JSON.parse(raw) as { mime: string; data: string };
  return { mime: parsed.mime, bytes: Buffer.from(parsed.data, 'base64') };
}

/** Esito: logo trovato, nessun logo nelle fonti, o download fallito (riprovare più tardi). */
type LogoOutcome = { logo: LogoResult } | { logo: null; failed: boolean };

async function downloadLogo(
  brandId: string,
  commons: CommonsInfo | undefined,
  fileName: string | null,
  website: string | null,
  brandfetch: BrandfetchBrand | null,
): Promise<LogoOutcome> {
  let commonsRaster: LogoResult | null = null;
  if (commons && fileName) {
    const res = await cachedImage(`img:${commons.url}`, commons.url);
    // Download fallito (rete o limite): niente fallback, si riusa il logo già pubblicato.
    if (!res) return { logo: null, failed: true };
    const logo = toLogo(brandId, res.bytes, commons.mime, {
      source: 'wikimedia-commons',
      detail: `File:${fileName}`,
      license: commons.license ?? undefined,
      author: commons.author ?? undefined,
      verify: commons.mime !== 'image/svg+xml' ? true : undefined,
    });
    // Un SVG di Commons è la fonte migliore; un raster cede il passo a Brandfetch (spesso SVG).
    if (logo?.ext === 'svg') return { logo };
    commonsRaster = logo;
  }
  const domain = siteDomain(website);
  const fromBrandfetch =
    domain && brandfetch ? await brandfetchLogo(brandId, domain, brandfetch) : null;
  if (fromBrandfetch) return { logo: fromBrandfetch };
  if (commonsRaster) return { logo: commonsRaster };
  if (domain && process.env.LOGO_DEV_TOKEN) {
    const res = await cachedImage(
      `logo.dev:${domain}`,
      `https://img.logo.dev/${domain}?token=${process.env.LOGO_DEV_TOKEN}&size=512&format=png`,
    );
    const logo =
      res && toLogo(brandId, res.bytes, res.mime, { source: 'logo.dev', detail: domain });
    if (logo) return { logo };
  }
  if (domain && process.env.BRANDFETCH_CLIENT_ID) {
    const res = await cachedImage(
      `brandfetch:${domain}`,
      `https://cdn.brandfetch.io/${domain}/w/512/h/512/logo?c=${process.env.BRANDFETCH_CLIENT_ID}`,
    );
    const logo =
      res && toLogo(brandId, res.bytes, res.mime, { source: 'brandfetch', detail: domain });
    if (logo) return { logo };
  }
  return { logo: null, failed: false };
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

// ---------------------------------------------------------------- catalogo pubblicato

type Published = {
  brands: Brand[];
  sources: Map<string, BrandSources>;
  ids: PublishedIds;
};

function emptyPublished(): PublishedIds {
  return { byWikidata: new Map(), byName: new Map() };
}

/** Catalogo già committato: fonte degli id da non cambiare e dei loghi da riusare. */
async function loadPublished(): Promise<Published | null> {
  const brandsFile = path.join(CATALOG_DIR, 'brands.json');
  const sourcesFile = path.join(CATALOG_DIR, 'brands.sources.json');
  if (!existsSync(brandsFile) || !existsSync(sourcesFile)) return null;
  const brands = JSON.parse(await readFile(brandsFile, 'utf8')) as Brand[];
  const sourceList = JSON.parse(await readFile(sourcesFile, 'utf8')) as BrandSources[];
  const sources = new Map(sourceList.map((s) => [s.brandId, s]));
  const ids = emptyPublished();
  for (const b of brands) {
    const qid = sources.get(b.brandId)?.wikidata;
    if (qid) ids.byWikidata.set(qid, b.brandId);
    else ids.byName.set(normalizeName(b.brandName), b.brandId);
  }
  return { brands, sources, ids };
}

/** Logo già pubblicato per un brand il cui download è fallito in questa esecuzione. */
async function previousLogo(
  brandId: string,
  previous: Published | null,
): Promise<LogoResult | null> {
  const old = previous?.brands.find((b) => b.brandId === brandId);
  const source = previous?.sources.get(brandId)?.logo;
  if (!old?.logo || !source || source.source === 'missing') return null;
  const file = old.logo.replace(/^brands\//, '');
  const full = path.join(ASSETS_DIR, file);
  if (!existsSync(full)) return null;
  return { file, ext: path.extname(file).slice(1), bytes: await readFile(full), source };
}

// ---------------------------------------------------------------- main

async function main(): Promise<void> {
  const nsi = await loadNsi();
  const italian = nsiCandidates(nsi);
  const candidates = [...italian, ...(await seedCandidates(nsi, italian))];
  const previous = RESET_IDS ? null : await loadPublished();
  if (RESET_IDS)
    log('! --reset-ids: id riassegnati da zero (solo prima della prima pubblicazione)');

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

  const ordered = [...unique.values()].sort(
    (a, b) =>
      a.name.localeCompare(b.name, 'it') || (a.wikidata ?? '').localeCompare(b.wikidata ?? ''),
  );
  log(`· loghi e colori (${ordered.length} brand)`);
  await mkdir(ASSETS_DIR, { recursive: true });
  const writtenAssets = new Set<string>();

  const ids = assignBrandIds(ordered, previous?.ids ?? emptyPublished());
  const overrides = await loadOverrides();
  if (!IMAGEMAGICK)
    log('! ImageMagick non trovato: colori stimati solo dal testo degli SVG, siti non letti');

  for (const [index, c] of ordered.entries()) {
    const brandId = ids[index] as string;
    const info = c.wikidata ? wikidata.get(c.wikidata) : undefined;
    const brandfetch = await loadBrandfetch(siteDomain(info?.website ?? null));
    const outcome = await downloadLogo(
      brandId,
      info?.logoFile ? commons.get(info.logoFile) : undefined,
      info?.logoFile ?? null,
      info?.website ?? null,
      overrides.rejectedBrandfetchLogos.has(brandId) ? null : brandfetch,
    );
    let logo = outcome.logo;
    if (!logo && 'failed' in outcome && outcome.failed) {
      incompleteRun = true;
      logo = await previousLogo(brandId, previous);
    }

    let color: string;
    let colorSource: FieldSource;
    const override = overrides.colors.get(brandId);
    const fromBrandfetch = brandfetch ? pickBrandfetchColor(brandfetch) : null;
    const fromLogo = logo ? logoColor(logo) : null;
    const fromSite =
      !override && !info?.color && !fromBrandfetch && !fromLogo && info?.website
        ? await websiteColor(info.website)
        : null;
    if (override) {
      color = override;
      colorSource = { source: 'curated', detail: 'scripts/brands/overrides.json' };
    } else if (info?.color) {
      color = info.color;
      colorSource = { source: 'wikidata', detail: 'P465' };
    } else if (fromBrandfetch) {
      color = fromBrandfetch;
      colorSource = {
        source: 'brandfetch',
        detail: siteDomain(info?.website ?? null) ?? undefined,
        // Su un brand non rivendicato i colori sono estratti in automatico da Brandfetch.
        verify: brandfetch?.claimed ? undefined : true,
      };
    } else if (fromLogo) {
      color = fromLogo.color;
      colorSource = { source: 'estimated-from-logo', detail: fromLogo.method, verify: true };
    } else if (fromSite) {
      color = fromSite.color;
      colorSource = {
        source: 'estimated-from-website-icon',
        detail: fromSite.detail,
        verify: true,
      };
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

  // Id già pubblicati e usciti dalle fonti: restano nel catalogo, perché le carte li usano.
  const produced = new Set(brands.map((b) => b.brandId));
  for (const old of previous?.brands ?? []) {
    if (produced.has(old.brandId)) continue;
    const oldSource = previous?.sources.get(old.brandId);
    const file = old.logo.replace(/^brands\//, '');
    const hasAsset = file !== '' && existsSync(path.join(ASSETS_DIR, file));
    if (hasAsset) writtenAssets.add(file);
    brands.push({ ...old, logo: hasAsset ? old.logo : '' });
    sources.push({
      brandId: old.brandId,
      wikidata: oldSource?.wikidata ?? null,
      origin: { source: 'retained', detail: 'non più presente nelle fonti', verify: true },
      color: oldSource?.color ?? { source: 'retained', verify: true },
      logo: hasAsset && oldSource ? oldSource.logo : { source: 'missing', verify: true },
      website: oldSource?.website ?? null,
    });
  }

  // Rimuove i loghi di brand non più presenti (solo file gestiti da questo script).
  // Non a esecuzione incompleta: un logo solo non riscaricato non va cancellato.
  for (const file of incompleteRun ? [] : await readdir(ASSETS_DIR)) {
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
  const estimated = sources.filter((s) => s.color.verify);
  const lowContrast = brands.filter(
    (b) => Math.max(contrastRatio(b.color, '#FFFFFF'), contrastRatio(b.color, '#111827')) < 4.5,
  );
  const toVerifyOrigin = sources.filter((s) => s.origin.verify);
  const countColor = (source: string) => sources.filter((s) => s.color.source === source).length;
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
| Colore da Wikidata | ${sources.filter((s) => s.color.source === 'wikidata').length} |
| Colore da Brandfetch | ${countColor('brandfetch')} |
| Colore scelto a mano (overrides.json) | ${sources.filter((s) => s.color.source === 'curated').length} |
| Colore dal logo / dall'icona del sito / di ripiego | ${countColor('estimated-from-logo')} / ${countColor('estimated-from-website-icon')} / ${countColor('fallback-palette')} |
| Colore stimato (da verificare) | ${estimated.length} |
| Contrasto < 4.5:1 sia con bianco sia con #111827 | ${lowContrast.length} |
| Brand del seed trovati con ricerca per nome (da verificare) | ${toVerifyOrigin.length} |
| Brand mantenuti perché già pubblicati (non più nelle fonti) | ${sources.filter((s) => s.origin.source === 'retained').length} |
${incompleteRun ? '\n> Esecuzione incompleta: alcuni loghi o dati non sono stati scaricati (limiti o errori di rete, crediti Brandfetch esauriti; per Wikimedia impostare `BRANDS_UA_CONTACT`). Sono stati mantenuti i loghi già pubblicati; rilanciare lo script: la cache riprende da dove si è fermato.\n' : ''}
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

// Uscita esplicita: connessioni keep-alive rimaste aperte (siti, API) non devono tenere
// in vita il processo dopo che il catalogo è stato scritto.
main().then(
  () => process.exit(0),
  (error: unknown) => {
    process.stderr.write(`Errore: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exit(1);
  },
);
