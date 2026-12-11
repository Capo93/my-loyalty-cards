import type { Brand, BrandSwatch } from './types';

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

/** Brand di esempio già noti (nomi inventati: i loghi reali sostituiranno le sigle). */
export const SAMPLE_BRANDS: readonly Brand[] = [
  {
    id: 'mercato-verde',
    name: 'Mercato Verde',
    monogram: 'MV',
    color: '#8DB872',
    onColor: '#1F3514',
  },
  {
    id: 'libreria-aurora',
    name: 'Libreria Aurora',
    monogram: 'LA',
    color: '#F4A26B',
    onColor: '#4A2108',
  },
  {
    id: 'profumeria-iris',
    name: 'Profumeria Iris',
    monogram: 'PI',
    color: '#B9A2E0',
    onColor: '#2E1F55',
  },
  { id: 'caffe-bruno', name: 'Caffè Bruno', monogram: 'CB', color: '#C48A5C', onColor: '#2E1608' },
  { id: 'sport-vetta', name: 'Sport Vetta', monogram: 'SV', color: '#7FB7C9', onColor: '#10333F' },
  {
    id: 'farmacia-sole',
    name: 'Farmacia Sole',
    monogram: 'FS',
    color: '#F5C84C',
    onColor: '#4A3500',
  },
  { id: 'cinema-lux', name: 'Cinema Lux', monogram: 'CL', color: '#EE8778', onColor: '#4A1209' },
  {
    id: 'pet-shop-fido',
    name: 'Pet Shop Fido',
    monogram: 'PF',
    color: '#E8B98E',
    onColor: '#44270F',
  },
];
