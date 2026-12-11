import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { COLORS, RADII, SIZES, SPACING, TYPOGRAPHY } from '@/theme';

import type { BrandSummary } from '../types';
import { BrandMonogram } from './BrandMonogram';

interface BrandTileProps {
  summary: BrandSummary;
  onPress: (summary: BrandSummary) => void;
}

/** Riquadro della Home: una carta per brand, chip con il numero solo se le carte sono più di una. */
export const BrandTile = memo(function BrandTile({ summary, onPress }: BrandTileProps) {
  const { brand, cards } = summary;
  const count = cards.length;
  const multi = count > 1;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={multi ? `${brand.name}, ${count} carte` : brand.name}
      accessibilityHint={multi ? 'Apre il dettaglio del brand' : 'Mostra la carta'}
      onPress={() => onPress(summary)}
      style={({ pressed }) => [
        styles.tile,
        { backgroundColor: brand.color },
        pressed && styles.pressed,
      ]}
    >
      <BrandMonogram brand={brand} size="sm" />
      <Text style={[styles.name, { color: brand.onColor }]} numberOfLines={2}>
        {brand.name}
      </Text>
      {multi ? (
        <View style={styles.chip} testID={`chip-${brand.id}`}>
          <Icon name="cards" size={12} color={brand.onColor} strokeWidth={2.4} />
          <Text style={[styles.chipText, { color: brand.onColor }]}>{count}</Text>
        </View>
      ) : null}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minHeight: SIZES.homeTileHeight,
    padding: 14,
    borderRadius: RADII.card,
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  pressed: { opacity: 0.85 },
  name: { ...TYPOGRAPHY.bodyStrong, fontSize: 14, lineHeight: 17 },
  chip: {
    position: 'absolute',
    top: SPACING.lg,
    right: SPACING.lg,
    height: 24,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  chipText: { ...TYPOGRAPHY.smallBold },
});
