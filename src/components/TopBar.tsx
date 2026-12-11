import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { COLORS, SIZES, TYPOGRAPHY } from '@/theme';

interface TopBarProps {
  left?: ReactNode;
  /** Testo a destra, es. "Passo 1 di 2". */
  step?: string;
  right?: ReactNode;
  dark?: boolean;
}

export function TopBar({ left, step, right, dark = false }: TopBarProps) {
  return (
    <View style={styles.row}>
      <View style={styles.slot}>{left}</View>
      {step ? (
        <Text style={[styles.step, dark && styles.stepDark]} accessibilityRole="text">
          {step}
        </Text>
      ) : null}
      <View style={[styles.slot, styles.right]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: SIZES.touch,
  },
  slot: { minWidth: SIZES.touch },
  right: { alignItems: 'flex-end' },
  step: { ...TYPOGRAPHY.label, color: COLORS.textSecondary },
  stepDark: { color: COLORS.darkTextSecondary },
});
