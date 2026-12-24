import {
  assignBrandIds,
  brandfetchLogoCandidates,
  dominantPixelColor,
  dominantSvgColor,
  isSafeSvg,
  normalizeHex,
  normalizeName,
  pickBrandfetchColor,
  siteIconUrls,
  slugify,
} from './lib';

/** Immagine RGBA fatta di blocchi di colore: [r, g, b, a, numero di pixel]. */
function pixels(...blocks: [number, number, number, number, number][]): Uint8Array {
  return new Uint8Array(blocks.flatMap(([r, g, b, a, n]) => Array(n).fill([r, g, b, a]).flat()));
}

const none = { byWikidata: new Map<string, string>(), byName: new Map<string, string>() };

describe('script del catalogo brand', () => {
  it('slug e nomi normalizzati', () => {
    expect(slugify('La Feltrinelli')).toBe('la-feltrinelli');
    expect(slugify('Acqua & Sapone')).toBe('acqua-e-sapone');
    expect(slugify('Tigotà')).toBe('tigota');
    expect(normalizeName('Media World')).toBe(normalizeName('MediaWorld'));
  });

  it('normalizza i colori HEX', () => {
    expect(normalizeHex('e30613')).toBe('#E30613');
    expect(normalizeHex('#fa0')).toBe('#FFAA00');
    expect(normalizeHex('rosso')).toBeNull();
  });

  it('ricava il colore dominante ignorando bianchi, neri e grigi', () => {
    const svg =
      '<svg><path fill="#fff"/><path fill="#E30613"/><path fill="#e30613"/><path fill="#00f"/></svg>';
    expect(dominantSvgColor(svg)).toBe('#E30613');
    expect(dominantSvgColor('<svg><path fill="#000"/></svg>')).toBeNull();
  });

  it('rifiuta SVG con script, eventi, HTML o riferimenti esterni', () => {
    expect(isSafeSvg('<svg><use href="#a"/><path fill="url(#g)"/></svg>')).toBe(true);
    expect(isSafeSvg('<svg><image href="data:image/png;base64,AA"/></svg>')).toBe(true);
    expect(isSafeSvg('<svg><script>alert(1)</script></svg>')).toBe(false);
    expect(isSafeSvg('<svg onload="x()"></svg>')).toBe(false);
    expect(isSafeSvg('<svg><foreignObject/></svg>')).toBe(false);
    expect(isSafeSvg('<svg><image xlink:href="https://evil.example/x.png"/></svg>')).toBe(false);
    expect(isSafeSvg('<svg><path style="fill:url(https://evil.example/a)"/></svg>')).toBe(false);
  });

  it('assegna id univoci e riprende quelli già pubblicati', () => {
    const first = assignBrandIds(
      [
        { name: 'Coop', wikidata: 'Q2' },
        { name: 'Coop', wikidata: 'Q1' },
        { name: 'Brico', wikidata: null },
      ],
      none,
    );
    expect(first).toEqual(['coop', 'coop-q1', 'brico']);

    // Rinomina nella fonte e nuovo omonimo: gli id pubblicati non cambiano né vengono riusati.
    const published = {
      byWikidata: new Map([
        ['Q2', 'coop'],
        ['Q1', 'coop-q1'],
      ]),
      byName: new Map([['brico', 'brico']]),
    };
    expect(
      assignBrandIds(
        [
          { name: 'Coop', wikidata: 'Q0' },
          { name: 'Coop Italia', wikidata: 'Q2' },
          { name: 'Brico', wikidata: null },
        ],
        published,
      ),
    ).toEqual(['coop-q0', 'coop', 'brico']);
  });

  it('misura il colore dominante sui pixel, ignorando fondo bianco e trasparenza', () => {
    const logo = pixels(
      [255, 255, 255, 255, 500],
      [0, 0, 0, 0, 500],
      [227, 6, 19, 255, 60],
      [20, 20, 20, 255, 40],
    );
    expect(dominantPixelColor(logo)).toBe('#E30613');
  });

  it('un logo quasi tutto nero resta nero anche con un piccolo accento colorato', () => {
    const logo = pixels([0, 0, 0, 255, 95], [227, 6, 19, 255, 5]);
    expect(dominantPixelColor(logo)).toBe('#000000');
    expect(dominantPixelColor(pixels([255, 255, 255, 255, 10]))).toBeNull();
  });

  it('elenca le icone del sito dalla più grande, con i percorsi convenzionali in coda', () => {
    const html =
      '<link rel="icon" href="/favicon-32.png" sizes="32x32"><link rel="apple-touch-icon" sizes="180x180" href="/touch.png"><link rel="stylesheet" href="/a.css">';
    expect(siteIconUrls(html, 'https://www.esempio.it/negozi/')).toEqual([
      'https://www.esempio.it/touch.png',
      'https://www.esempio.it/favicon-32.png',
      'https://www.esempio.it/apple-touch-icon.png',
      'https://www.esempio.it/favicon.ico',
    ]);
  });

  it('da Brandfetch sceglie il colore di marca e i loghi adatti al fondo bianco', () => {
    expect(
      pickBrandfetchColor({
        colors: [
          { hex: '#000000', type: 'dark' },
          { hex: '#ffcd00', type: 'accent' },
        ],
      }),
    ).toBe('#FFCD00');
    expect(pickBrandfetchColor({ colors: [{ hex: 'nero', type: 'brand' }] })).toBeNull();
    expect(
      pickBrandfetchColor({
        colors: [
          { hex: '#FFFFFF', type: 'accent' },
          { hex: '#1A1A1A', type: 'dark' },
        ],
      }),
    ).toBe('#1A1A1A');
    const candidates = brandfetchLogoCandidates({
      logos: [
        { type: 'icon', theme: 'dark', formats: [{ src: 'https://a/icon.jpeg', format: 'jpeg' }] },
        { type: 'logo', theme: 'light', formats: [{ src: 'https://a/white.svg', format: 'svg' }] },
        {
          type: 'logo',
          theme: 'dark',
          formats: [
            { src: 'https://a/logo.png', format: 'png' },
            { src: 'https://a/logo.svg', format: 'svg' },
            { src: 'http://a/insecure.svg', format: 'svg' },
          ],
        },
      ],
    }).map((c) => c.src);
    expect(candidates).toEqual(['https://a/logo.svg', 'https://a/logo.png', 'https://a/icon.jpeg']);
  });
});
