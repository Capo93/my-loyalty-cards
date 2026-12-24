import { Pressable, StyleSheet, Text } from 'react-native';

import { Icon } from '@/components/Icon';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '@/theme';

interface NewBrandOptionProps {
  onPress: () => void;
}

/** Ultimo riquadro tratteggiato della griglia: porta al passo 1b. */
export function NewBrandOption({ onPress }: NewBrandOptionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Brand non presente"
      accessibilityHint="Crea un nuovo brand"
      onPress={onPress}
      style={({ pressed }) => [styles.option, pressed && styles.pressed]}
    >
      <Icon name="plus" size={22} color={COLORS.accentSoftText} strokeWidth={2.4} />
      <Text style={styles.text}>Brand non presente</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  option: {
    flex: 1,
    minHeight: 118,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.borderDashed,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md - 2,
  },
  pressed: { opacity: 0.75 },
  text: { ...TYPOGRAPHY.smallBold, textAlign: 'center', color: COLORS.accentSoftText },
});
