import { z } from 'zod';

import { isCatalogBrandId } from '@/features/cards/catalog';
import { brandSchema, cardNumberSchema, codeFormatSchema } from '@/features/cards/schemas';
import type { Brand, LoyaltyCard } from '@/features/cards/types';
import { readableTextColor } from '@/utils/color';
import { monogram } from '@/utils/text';

/** Versione del formato dei dati nel messaggio: va alzata se cambia in modo incompatibile. */
export const SHARE_CODE_VERSION = 1;
const MARKER = 'lemiecarte:v';
/**
 * Riga dei dati: termina con un punto, così si riconosce anche se un'app la spezza andando a capo
 * (gli spazi in mezzo si tolgono prima di decodificare). Senza punto vale fino al primo spazio.
 */
const CODE_PATTERN = /lemiecarte:v(\d+):(?:([A-Za-z0-9_\-\s]+?)\.|([A-Za-z0-9_-]+))/;

/** Colore del brand quando il messaggio non lo indica. */
const FALLBACK_COLOR = '#5B6472';

const payloadSchema = z.object({
  /** Id del brand: del catalogo, oppure del brand creato da chi condivide. */
  b: z.string().min(1).max(100),
  /** Nome del brand, per ritrovarlo per nome se l'id non c'è. */
  bn: brandSchema.shape.name,
  /**
   * Colore del brand: serve se chi riceve non ha quel brand (creato dall'utente, o del catalogo
   * di una versione più recente dell'app).
   */
  bc: brandSchema.shape.color.optional(),
  n: cardNumberSchema,
  f: codeFormatSchema,
});

export type SharedCardPayload = z.infer<typeof payloadSchema>;

/** Messaggio senza dati di carta validi, con un testo da mostrare all'utente. */
export class ShareCodeError extends Error {}

/** Base64url dei byte UTF-8 del testo (senza TextDecoder, che Hermes non ha). */
function toBase64Url(text: string): string {
  const binary = encodeURIComponent(text).replace(/%([0-9A-F]{2})/g, (_m, hex: string) =>
    String.fromCharCode(parseInt(hex, 16)),
  );
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(code: string): string {
  const base64 = code.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));
  return decodeURIComponent(
    Array.from(binary, (c) => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`).join(''),
  );
}

/** Messaggio da condividere: leggibile da una persona, con in fondo i dati per l'app. */
export function shareMessage(
  brand: Pick<Brand, 'id' | 'name' | 'color'>,
  card: Pick<LoyaltyCard, 'number' | 'format'>,
): string {
  const payload: SharedCardPayload = {
    b: brand.id,
    bn: brand.name,
    bc: brand.color,
    n: card.number,
    f: card.format,
  };
  const code = `${MARKER}${SHARE_CODE_VERSION}:${toBase64Url(JSON.stringify(payload))}.`;
  return [
    `Ti condivido la mia carta ${brand.name}.`,
    `Codice: ${card.number}`,
    '',
    'Per aggiungerla copia tutto il messaggio e incollalo in Le mie carte: Nuova carta → Incolla carta condivisa.',
    '',
    code,
  ].join('\n');
}

/** Legge i dati della carta dal testo incollato (anche con altro testo intorno). */
export function parseShareMessage(text: string): SharedCardPayload {
  const match = CODE_PATTERN.exec(text);
  if (!match) {
    throw new ShareCodeError(
      'Nel testo non c’è una carta condivisa. Copia tutto il messaggio ricevuto.',
    );
  }
  if (Number(match[1]) > SHARE_CODE_VERSION) {
    throw new ShareCodeError(
      'La carta è stata condivisa da una versione più recente dell’app: aggiornala.',
    );
  }
  let raw: unknown;
  try {
    raw = JSON.parse(fromBase64Url((match[2] ?? match[3] ?? '').replace(/\s+/g, '')));
  } catch {
    raw = null;
  }
  const parsed = payloadSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ShareCodeError(
      'Il messaggio è incompleto o modificato: chiedi di condividere di nuovo la carta.',
    );
  }
  return parsed.data;
}

/**
 * Brand e carta ricevuti, nella forma che usa l'import (planImport, issue #10). La carta prende
 * un id nuovo: quello di chi condivide appartiene ai suoi dati.
 */
export function sharedCardData(payload: SharedCardPayload, now: Date, id: string) {
  const brand: Brand | null = isCatalogBrandId(payload.b)
    ? null
    : {
        id: payload.b,
        name: payload.bn,
        monogram: monogram(payload.bn),
        color: payload.bc ?? FALLBACK_COLOR,
        onColor: readableTextColor(payload.bc ?? FALLBACK_COLOR),
      };
  const iso = now.toISOString();
  const card: LoyaltyCard = {
    id,
    brandId: payload.b,
    alias: '',
    number: payload.n,
    format: payload.f,
    createdAt: iso,
    updatedAt: iso,
  };
  return { customBrands: brand ? [brand] : [], cards: [card], unreadable: 0 };
}
