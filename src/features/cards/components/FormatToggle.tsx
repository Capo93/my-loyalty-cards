import { Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS, RADII, SIZES, SPACING, TYPOGRAPHY } from '@/theme';

import { formatLabel } from '../code';
import type { CodeFormat } from '../types';

const OPTIONS: CodeFormat[] = ['barcode', 'qr'];

interface FormatToggleProps {
  value: CodeFormat;
  onChange: (format: CodeFormat) => void;
}

/** Selettore Barcode / QR code. */
export function FormatToggle({ value, onChange }: FormatToggleProps) {
  return (
    <View style={styles.group} accessibilityRole="radiogroup" accessibilityLabel="Tipo di codice">
      {OPTIONS.map((option) => {
        const selected = option === value;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(option)}
            style={[styles.option, selected && styles.selected]}
          >
            <Text style={styles.text}>{formatLabel(option)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    gap: SPACING.xs,
    padding: SPACING.xs,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surface,
  },
  option: {
    flex: 1,
    minHeight: SIZES.touch,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: COLORS.white },
  text: { ...TYPOGRAPHY.bodyStrong, fontSize: 14, color: COLORS.text },
});
