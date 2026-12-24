/** Spaziature in pt. */
export const SPACING = {
  xxs: 2,
  xs: 4,
  sm: 6,
  md: 10,
  lg: 12,
  xl: 16,
  xlPlus: 18,
  xxl: 20,
  xxxl: 24,
  screenTop: 16,
  screenHorizontal: 20,
} as const;

/** Raggi: 14–16 pt per campi e bottoni, 18–22 pt per le carte. */
export const RADII = {
  sm: 10,
  md: 14,
  lg: 16,
  card: 18,
  cardLarge: 22,
  sheet: 26,
  pill: 999,
} as const;

/** Area di tocco minima (44 pt) e misure ricorrenti del mockup. */
export const SIZES = {
  touch: 44,
  input: 48,
  search: 46,
  button: 56,
  homeTileHeight: 140,
  homeLogoPlate: 84,
  pickLogoPlate: 56,
  stackCardHeight: 210,
  stackVisibleStrip: 72,
} as const;
