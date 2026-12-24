import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { COLORS, FONT_FAMILY, RADII } from '@/theme';

import type { Brand } from '../types';

interface BrandLogoPlateProps {
  brand: Pick<Brand, 'monogram' | 'color' | 'onColor' | 'logo'>;
  /** Altezza della targa: la larghezza segue il contenitore. */
  height: number;
  /**
   * Dove sta la targa: sul colore del brand (Home) o su sfondo chiaro (scelta del brand).
   * Senza logo cambia il fondo della sigla: velatura chiara sul colore, colore pieno sul chiaro.
   */
  surface: 'brand' | 'light';
}

/**
 * Logo del brand in grande, su una targa bianca larga quanto il contenitore: i loghi sono quasi
 * sempre orizzontali e in un riquadro quadrato resterebbero minuscoli. Senza logo, la sigla.
 * Decorativo: il nome è sempre scritto accanto.
 */
export function BrandLogoPlate({ brand, height, surface }: BrandLogoPlateProps) {
  const radius = Math.min(RADII.md, height / 4);
  if (brand.logo !== undefined) {
    return (
      <View
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        style={[
          styles.plate,
          styles.logoPlate,
          surface === 'light' && styles.outlined,
          { height, borderRadius: radius, padding: height * LOGO_INSET },
        ]}
      >
        <Image source={brand.logo} style={styles.logo} contentFit="contain" />
      </View>
    );
  }
  const onBrand = surface === 'brand';
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.plate,
        onBrand ? styles.veil : { backgroundColor: brand.color },
        { height, borderRadius: radius },
      ]}
    >
      <Text
        style={[styles.monogram, { fontSize: height * 0.42, color: brand.onColor }]}
        allowFontScaling={false}
      >
        {brand.monogram}
      </Text>
    </View>
  );
}

/** Margine interno del logo, in proporzione all'altezza della targa. */
const LOGO_INSET = 0.14;

const styles = StyleSheet.create({
  plate: { alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  logoPlate: { backgroundColor: COLORS.white },
  outlined: { borderWidth: 1, borderColor: COLORS.borderSubtle },
  veil: { backgroundColor: COLORS.plateVeil },
  logo: { width: '100%', height: '100%' },
  monogram: { fontFamily: FONT_FAMILY.extraBold, letterSpacing: 0.5 },
});
