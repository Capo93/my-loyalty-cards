import { Link, Stack } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { Screen } from '@/components/Screen';
import { COLORS, TYPOGRAPHY } from '@/theme';

export default function NotFound() {
  return (
    <Screen>
      <Stack.Screen options={{ title: 'Pagina non trovata' }} />
      <Text style={styles.title} accessibilityRole="header">
        Pagina non trovata
      </Text>
      <Link href="/" style={styles.link}>
        Torna alle carte
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...TYPOGRAPHY.title, color: COLORS.text },
  link: { ...TYPOGRAPHY.bodyStrong, color: COLORS.accent, paddingVertical: 12 },
});
