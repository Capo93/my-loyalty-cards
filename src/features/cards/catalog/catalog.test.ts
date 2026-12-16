import { contrastRatio } from '@/utils/color';

import { CATALOG_BRANDS, findCatalogBrand, isCatalogBrandId } from '.';
import brandsJson from './brands.json';
import sourcesJson from './brands.sources.json';

describe('catalogo brand', () => {
  it('ha id univoci, colori HEX validi ed è ordinato per nome', () => {
    const ids = brandsJson.map((b) => b.brandId);
    expect(new Set(ids).size).toBe(ids.length);
    for (const b of brandsJson) {
      expect(b.color).toMatch(/^#[0-9A-F]{6}$/);
      expect(b.brandId).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
    const names = brandsJson.map((b) => b.brandName);
    // Due voci con lo stesso nome sarebbero indistinguibili nella scelta (anche a screen reader).
    expect(new Set(names.map((n) => n.toLowerCase())).size).toBe(names.length);
    expect([...names].sort((a, b) => a.localeCompare(b, 'it'))).toEqual(names);
  });

  it('traccia la fonte di ogni brand in un file separato', () => {
    expect(sourcesJson.map((s) => s.brandId)).toEqual(brandsJson.map((b) => b.brandId));
  });

  it('sceglie il colore del testo con il contrasto migliore tra bianco e scuro', () => {
    for (const brand of CATALOG_BRANDS) {
      const other = brand.onColor === '#FFFFFF' ? '#111827' : '#FFFFFF';
      expect(contrastRatio(brand.color, brand.onColor)).toBeGreaterThanOrEqual(
        contrastRatio(brand.color, other),
      );
    }
  });

  it('trova i brand per id e associa il logo solo se esiste l’asset', () => {
    const first = brandsJson[0]!;
    expect(isCatalogBrandId(first.brandId)).toBe(true);
    expect(findCatalogBrand(first.brandId)?.name).toBe(first.brandName);
    expect(isCatalogBrandId('custom-xyz')).toBe(false);
    for (const entry of brandsJson) {
      expect(findCatalogBrand(entry.brandId)?.logo !== undefined).toBe(entry.logo !== '');
    }
  });
});
