import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '@/theme';

import type { Brand } from '../types';
import { BrandMonogram } from './BrandMonogram';

interface BrandOptionProps {
  brand: Brand;
  selected: boolean;
  onSelect: (brandId: string) => void;
}

export const BrandOption = memo(function BrandOption({
  brand,
  selected,
  onSelect,
}: BrandOptionProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={brand.name}
      accessibilityState={{ checked: selected }}
      onPress={() => onSelect(brand.id)}
      style={[styles.option, selected && styles.selected]}
    >
      <BrandMonogram brand={brand} size="md" />
      <Text style={styles.name} numberOfLines={2}>
        {brand.name}
      </Text>
      {selected ? (
        <View style={styles.check}>
          <Icon name="check" size={12} color={COLORS.white} strokeWidth={3} />
        </View>
      ) : null}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  option: {
    flex: 1,
    minHeight: 92,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.borderSubtle,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md - 2,
  },
  selected: { borderColor: COLORS.accent },
  name: {
    ...TYPOGRAPHY.smallBold,
    fontFamily: TYPOGRAPHY.captionSemiBold.fontFamily,
    textAlign: 'center',
    color: COLORS.text,
  },
  check: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
