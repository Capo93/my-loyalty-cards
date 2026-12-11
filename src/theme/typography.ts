import type { TextStyle } from 'react-native';

/** Famiglie caricate in app/_layout.tsx da @expo-google-fonts/plus-jakarta-sans. */
export const FONT_FAMILY = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extraBold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const TYPOGRAPHY = {
  display: { fontFamily: FONT_FAMILY.extraBold, fontSize: 32, letterSpacing: -0.5 },
  title: { fontFamily: FONT_FAMILY.extraBold, fontSize: 26 },
  heading: { fontFamily: FONT_FAMILY.extraBold, fontSize: 24 },
  headingSmall: { fontFamily: FONT_FAMILY.extraBold, fontSize: 18 },
  bodyStrong: { fontFamily: FONT_FAMILY.bold, fontSize: 16 },
  body: { fontFamily: FONT_FAMILY.regular, fontSize: 15 },
  bodySemiBold: { fontFamily: FONT_FAMILY.semiBold, fontSize: 15 },
  button: { fontFamily: FONT_FAMILY.bold, fontSize: 15 },
  label: { fontFamily: FONT_FAMILY.bold, fontSize: 13 },
  caption: { fontFamily: FONT_FAMILY.regular, fontSize: 13 },
  captionSemiBold: { fontFamily: FONT_FAMILY.semiBold, fontSize: 13 },
  small: { fontFamily: FONT_FAMILY.regular, fontSize: 12 },
  smallBold: { fontFamily: FONT_FAMILY.bold, fontSize: 12 },
  overline: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 13,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  code: { fontFamily: FONT_FAMILY.semiBold, fontSize: 17, letterSpacing: 3 },
} as const satisfies Record<string, TextStyle>;
