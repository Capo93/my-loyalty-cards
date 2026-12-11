/** Sigla del brand: iniziali delle prime due parole, oppure le prime due lettere. */
export function monogram(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w));
  if (words.length === 0) return '?';
  const letters = (w: string) => Array.from(w.replace(/[^\p{L}\p{N}]/gu, ''));
  const raw =
    words.length === 1
      ? letters(words[0] ?? '')
          .slice(0, 2)
          .join('')
      : words
          .slice(0, 2)
          .map((w) => letters(w)[0] ?? '')
          .join('');
  // toUpperCase può espandere un carattere ("ß" → "SS"): si tronca dopo.
  return Array.from(raw.toUpperCase()).slice(0, 2).join('');
}

/** Confronto per la ricerca: minuscole e senza accenti. */
export function normalizeForSearch(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function lastDigits(value: string, count = 4): string {
  return value.slice(-count);
}

/** Raggruppa a blocchi di 4 per la lettura ("1234 5678 90"). */
export function groupDigits(value: string, size = 4): string {
  return value.replace(new RegExp(`(.{${size}})(?=.)`, 'g'), '$1 ');
}

export function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
