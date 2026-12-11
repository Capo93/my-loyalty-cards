import { StyleSheet, View } from 'react-native';

import { COLORS, SPACING } from '@/theme';

interface PageDotsProps {
  count: number;
  index: number;
}

export function PageDots({ count, index }: PageDotsProps) {
  if (count < 2) return null;
  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="text"
      accessibilityLabel={`Carta ${index + 1} di ${count}. Scorri per le altre carte`}
    >
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.dot, i === index && styles.active]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: SPACING.sm },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.inactiveDot },
  active: { width: 18, backgroundColor: COLORS.white },
});
