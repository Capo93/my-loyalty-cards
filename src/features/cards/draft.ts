import { z } from 'zod';

import { monogram } from '@/utils/text';

import { BRAND_SWATCHES, findSwatch } from './catalog';
import { aliasSchema, brandNameSchema } from './schemas';
import type { Brand, BrandChoice } from './types';

/** Parametri di rotta tra passo 1 e passo 2: il brand nuovo si crea solo al salvataggio. */
export type DraftParams =
  { brandId: string; alias: string } | { brandName: string; swatch: string; alias: string };

const draftSchema = z.union([
  z.object({ brandId: z.string().min(1), alias: aliasSchema.default('') }),
  z.object({
    brandName: brandNameSchema,
    swatch: z.enum(BRAND_SWATCHES.map((s) => s.key) as [string, ...string[]]),
    alias: aliasSchema.default(''),
  }),
]);

export interface CardDraft {
  choice: BrandChoice;
  alias: string;
}

export function draftToParams({ choice, alias }: CardDraft): DraftParams {
  return choice.kind === 'existing'
    ? { brandId: choice.brandId, alias }
    : { brandName: choice.name, swatch: choice.swatchKey, alias };
}

/** I parametri di rotta sono input esterno (anche da deep link): si validano. */
export function parseDraftParams(
  params: Record<string, string | string[] | undefined>,
): CardDraft | null {
  const flat = Object.fromEntries(
    Object.entries(params).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]),
  );
  const parsed = draftSchema.safeParse(flat);
  if (!parsed.success) return null;
  const data = parsed.data;
  return 'brandId' in data
    ? { choice: { kind: 'existing', brandId: data.brandId }, alias: data.alias }
    : { choice: { kind: 'new', name: data.brandName, swatchKey: data.swatch }, alias: data.alias };
}

/** Brand da mostrare durante il flusso (esistente o anteprima del nuovo). */
export function resolveDraftBrand(
  choice: BrandChoice,
  brands: readonly Brand[],
): Brand | undefined {
  if (choice.kind === 'existing') return brands.find((b) => b.id === choice.brandId);
  const swatch = findSwatch(choice.swatchKey);
  return {
    id: 'draft',
    name: choice.name,
    monogram: monogram(choice.name),
    color: swatch.color,
    onColor: swatch.onColor,
  };
}
