import { Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS, SIZES, SPACING, TYPOGRAPHY } from '@/theme';

import { BRAND_SWATCHES } from '../catalog';

interface SwatchPickerProps {
  value: string;
  onChange: (key: string) => void;
}

/** Scelta del colore tra le 8 tinte. */
export function SwatchPicker({ value, onChange }: SwatchPickerProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Colore</Text>
      <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Colore">
        {BRAND_SWATCHES.map((swatch) => {
          const selected = swatch.key === value;
          return (
            <Pressable
              key={swatch.key}
              accessibilityRole="radio"
              accessibilityLabel={swatch.label}
              accessibilityState={{ checked: selected }}
              onPress={() => onChange(swatch.key)}
              hitSlop={4}
              style={styles.hit}
            >
              <View style={[styles.ring, selected && styles.ringSelected]}>
                <View style={[styles.swatch, { backgroundColor: swatch.color }]} />
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: SPACING.md },
  label: { ...TYPOGRAPHY.label, color: COLORS.text },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  hit: {
    minWidth: SIZES.touch - 4,
    minHeight: SIZES.touch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: { padding: 3, borderRadius: 24, borderWidth: 2, borderColor: 'transparent' },
  ringSelected: { borderColor: COLORS.accent },
  swatch: { width: 32, height: 32, borderRadius: 16 },
});
