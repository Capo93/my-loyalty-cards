import { readableTextColor } from '@/utils/color';
import { monogram } from '@/utils/text';

import type { Brand, BrandSwatch } from '../types';
import { BRAND_LOGOS } from './brandLogos.generated';
import brandsJson from './brands.json';

/** Le 8 tinte del passo 1b (issue #1). */
export const BRAND_SWATCHES: readonly BrandSwatch[] = [
  { key: 'salvia', label: 'Salvia', color: '#8DB872', onColor: '#1F3514' },
  { key: 'pesca', label: 'Pesca', color: '#F4A26B', onColor: '#4A2108' },
  { key: 'lavanda', label: 'Lavanda', color: '#B9A2E0', onColor: '#2E1F55' },
  { key: 'caffe', label: 'Caffè', color: '#C48A5C', onColor: '#2E1608' },
  { key: 'cielo', label: 'Cielo', color: '#7FB7C9', onColor: '#10333F' },
  { key: 'miele', label: 'Miele', color: '#F5C84C', onColor: '#4A3500' },
  { key: 'rosa', label: 'Rosa', color: '#EE8778', onColor: '#4A1209' },
  { key: 'sabbia', label: 'Sabbia', color: '#E8B98E', onColor: '#44270F' },
];

export const DEFAULT_SWATCH_KEY = 'rosa';

export function findSwatch(key: string): BrandSwatch {
  return BRAND_SWATCHES.find((s) => s.key === key) ?? (BRAND_SWATCHES[0] as BrandSwatch);
}

/** Voce di brands.json, generato da scripts/build-brands.ts (issue #4). */
interface CatalogEntry {
  brandId: string;
  brandName: string;
  color: string;
  logo: string;
}

/** Brand del catalogo: statici, non persistiti; i brand creati dall'utente stanno nello store. */
export const CATALOG_BRANDS: readonly Brand[] = (brandsJson as CatalogEntry[]).map((entry) => ({
  id: entry.brandId,
  name: entry.brandName,
  monogram: monogram(entry.brandName),
  color: entry.color,
  onColor: readableTextColor(entry.color),
  logo: BRAND_LOGOS[entry.brandId],
}));

const CATALOG_BY_ID = new Map(CATALOG_BRANDS.map((b) => [b.id, b]));

export function findCatalogBrand(id: string): Brand | undefined {
  return CATALOG_BY_ID.get(id);
}

export function isCatalogBrandId(id: string): boolean {
  return CATALOG_BY_ID.has(id);
}

/**
 * Brand segnaposto per una carta il cui brand non esiste più (es. id uscito dal catalogo):
 * la carta resta visibile e utilizzabile invece di essere scartata. Contrasto 6:1.
 */
export function placeholderBrand(id: string): Brand {
  return { id, name: 'Brand non disponibile', monogram: '?', color: '#5B6472', onColor: '#FFFFFF' };
}
