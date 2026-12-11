import { StyleSheet, Text, View } from 'react-native';

import { FONT_FAMILY } from '@/theme';

import type { Brand } from '../types';

const SIZES = {
  sm: { box: 34, radius: 10, font: 13 },
  md: { box: 38, radius: 11, font: 13 },
  lg: { box: 46, radius: 13, font: 16 },
  xl: { box: 56, radius: 16, font: 18 },
} as const;

interface BrandMonogramProps {
  brand: Pick<Brand, 'monogram' | 'color' | 'onColor'>;
  size?: keyof typeof SIZES;
  /** Su sfondo bianco: sigla nel colore del brand su riquadro colorato. */
  onLight?: boolean;
}

/** Sigla del brand (segnaposto del logo): decorativa, il nome è sempre scritto accanto. */
export function BrandMonogram({ brand, size = 'sm', onLight = false }: BrandMonogramProps) {
  const s = SIZES[size];
  const background = onLight ? brand.color : brand.onColor;
  const color = onLight ? brand.onColor : brand.color;
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.box,
        { width: s.box, height: s.box, borderRadius: s.radius, backgroundColor: background },
      ]}
    >
      <Text style={[styles.text, { fontSize: s.font, color }]} allowFontScaling={false}>
        {brand.monogram}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
  text: { fontFamily: FONT_FAMILY.extraBold },
});
