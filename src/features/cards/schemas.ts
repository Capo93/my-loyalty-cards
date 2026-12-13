import { z } from 'zod';

import { isHexColor } from '@/utils/color';

const hexColor = z.string().refine(isHexColor, 'Colore esadecimale non valido');

export const codeFormatSchema = z.enum(['barcode', 'qr']);

export const brandSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(40),
  monogram: z.string().min(1).max(3),
  color: hexColor,
  onColor: hexColor,
});

/** Numero carta: ASCII stampabile (anche i codici scansionati possono contenere lettere). */
export const cardNumberSchema = z
  .string()
  .trim()
  .min(1, 'Inserisci il numero della carta')
  .max(256, 'Il codice è troppo lungo')
  .regex(/^[\x20-\x7E]+$/, 'Il codice contiene caratteri non supportati');

/** Numero digitato a mano (passo 2b, tastiera numerica): solo cifre. */
export const manualNumberSchema = z
  .string()
  .trim()
  .min(1, 'Inserisci il numero della carta')
  .regex(/^\d+$/, 'Usa solo cifre')
  .min(4, 'Il numero deve avere almeno 4 cifre')
  .max(40, 'Il numero può avere al massimo 40 cifre');

export const aliasSchema = z.string().trim().max(30, "L'alias può avere al massimo 30 caratteri");

export const brandNameSchema = z
  .string()
  .trim()
  .min(1, 'Inserisci il nome del brand')
  .max(40, 'Il nome può avere al massimo 40 caratteri');

export const cardSchema = z.object({
  id: z.string().min(1),
  brandId: z.string().min(1),
  alias: aliasSchema,
  number: cardNumberSchema,
  format: codeFormatSchema,
  createdAt: z.string(),
  updatedAt: z.string().optional(),
});

export const deletedCardsSchema = z.record(z.string(), z.string());

/** Involucro dello stato persistito: i singoli record si validano uno per uno (vedi lo store). */
export const persistedEnvelopeSchema = z.object({
  customBrands: z.array(z.unknown()),
  cards: z.array(z.unknown()),
  deletedCards: z.unknown().optional(),
});

/** Primo messaggio d'errore, da mostrare sotto il campo. */
export function firstError(result: z.ZodSafeParseResult<unknown>): string | undefined {
  return result.success ? undefined : result.error.issues[0]?.message;
}
