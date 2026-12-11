import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '@/theme';

import type { Brand } from '../types';
import { BrandMonogram } from './BrandMonogram';

interface CardPreviewProps {
  brand: Pick<Brand, 'name' | 'monogram' | 'color' | 'onColor'>;
  subtitle: string;
  /** Brand fisso (passo 1c): etichetta con lucchetto. */
  locked?: boolean;
  height?: number;
}

/** Anteprima live della carta (passi 1b e 1c). */
export function CardPreview({ brand, subtitle, locked = false, height = 150 }: CardPreviewProps) {
  return (
    <View
      style={[styles.card, { height, backgroundColor: brand.color }]}
      accessible
      accessibilityLabel={`Anteprima carta ${brand.name}, ${subtitle}`}
    >
      <View style={styles.top}>
        <BrandMonogram brand={brand} size="lg" />
        {locked ? (
          <View style={styles.lock}>
            <Icon name="lock" size={12} color={brand.onColor} strokeWidth={2.4} />
            <Text style={[styles.lockText, { color: brand.onColor }]}>Brand</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.titles}>
        <Text style={[styles.name, { color: brand.onColor }]} numberOfLines={1}>
          {brand.name}
        </Text>
        <Text style={[styles.subtitle, { color: brand.onColor }]}>{subtitle}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 18,
    borderRadius: RADII.cardLarge,
    justifyContent: 'space-between',
  },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  lock: {
    height: 28,
    paddingHorizontal: SPACING.lg,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  lockText: { ...TYPOGRAPHY.smallBold },
  titles: { gap: SPACING.xxs },
  name: { ...TYPOGRAPHY.headingSmall },
  subtitle: { ...TYPOGRAPHY.captionSemiBold },
});
