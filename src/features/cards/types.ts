export type CodeFormat = 'barcode' | 'qr';

export interface Brand {
  id: string;
  name: string;
  /** Sigla mostrata al posto del logo. */
  monogram: string;
  /** Colore della carta. */
  color: string;
  /** Colore di testo e sigla sulla carta. */
  onColor: string;
  /** Asset del logo (solo brand del catalogo; mai persistito). */
  logo?: number;
}

export interface LoyaltyCard {
  id: string;
  brandId: string;
  /** Facoltativo: distingue più carte dello stesso brand. */
  alias: string;
  number: string;
  format: CodeFormat;
  createdAt: string;
  /** Ultima modifica (ISO): decide i conflitti della sincronizzazione. Assente nei dati della v1. */
  updatedAt?: string;
}

/** Carte eliminate: id → data di eliminazione (ISO), perché la sync non le faccia ricomparire. */
export type DeletedCards = Record<string, string>;

export interface BrandSummary {
  brand: Brand;
  cards: LoyaltyCard[];
}

export interface BrandSwatch {
  key: string;
  label: string;
  color: string;
  onColor: string;
}

/** Brand scelto al passo 1: uno esistente o uno nuovo (passo 1b), creato solo al salvataggio. */
export type BrandChoice =
  { kind: 'existing'; brandId: string } | { kind: 'new'; name: string; swatchKey: string };

export interface NewCardInput {
  brand: BrandChoice;
  alias: string;
  number: string;
  format: CodeFormat;
}

export interface CardPatch {
  alias?: string;
  number?: string;
  format?: CodeFormat;
}
