import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { COLORS, RADII, SIZES, SPACING, TYPOGRAPHY } from '@/theme';

import type { Brand } from '../types';
import { BrandLogoPlate } from './BrandLogoPlate';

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
      <BrandLogoPlate brand={brand} height={SIZES.pickLogoPlate} surface="light" />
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
    minHeight: 118,
    padding: SPACING.sm,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.borderSubtle,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: SPACING.sm,
  },
  selected: { borderColor: COLORS.accent },
  name: {
    ...TYPOGRAPHY.smallBold,
    fontFamily: TYPOGRAPHY.captionSemiBold.fontFamily,
    textAlign: 'center',
    color: COLORS.text,
    paddingHorizontal: SPACING.xxs,
  },
  check: {
    position: 'absolute',
    top: SPACING.xs,
    right: SPACING.xs,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: COLORS.background,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
