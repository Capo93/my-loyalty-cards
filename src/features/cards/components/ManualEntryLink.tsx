import { Pressable, StyleSheet, Text } from 'react-native';

import { COLORS, SIZES, SPACING, TYPOGRAPHY } from '@/theme';

/** Link dalla scansione al passo 2b. */
export function ManualEntryLink({ onPress }: { onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} style={styles.link} hitSlop={8}>
      <Text style={styles.text}>Preferisci inserirlo a mano?</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: {
    alignSelf: 'center',
    minHeight: SIZES.touch,
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
  },
  text: { ...TYPOGRAPHY.bodyStrong, fontSize: 14, color: COLORS.accentSoft },
});
