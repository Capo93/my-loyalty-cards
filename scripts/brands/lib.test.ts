import {
  assignBrandIds,
  dominantSvgColor,
  isSafeSvg,
  normalizeHex,
  normalizeName,
  slugify,
} from './lib';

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
});
