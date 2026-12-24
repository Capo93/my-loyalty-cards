import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '@/theme';

import { useExportCards } from '../hooks/useExportCards';

/** Sezione "Export carte" delle impostazioni (issue #10). */
export function ExportCardsSection() {
  const { cardCount, status, message, exportCards } = useExportCards();
  const busy = status === 'exporting';
  const description =
    cardCount === 0
      ? 'Non ci sono ancora carte da esportare.'
      : `Crea un file JSON con ${cardCount === 1 ? 'la tua carta' : `le tue ${cardCount} carte`}, da salvare o inviare a qualcuno.`;

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        Export carte
      </Text>
      <Text style={styles.text}>{description}</Text>
      <Button
        label={busy ? 'Esportazione…' : 'Esporta carte'}
        variant="secondary"
        icon="share"
        disabled={busy || cardCount === 0}
        onPress={() => void exportCards()}
      />
      {status === 'error' && message ? (
        <Text
          style={[styles.text, styles.error]}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
        >
          {message}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: SPACING.lg,
    padding: SPACING.xl,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surface,
  },
  sectionTitle: { ...TYPOGRAPHY.label, color: COLORS.textSecondary },
  text: { ...TYPOGRAPHY.caption, color: COLORS.textSecondary },
  error: { color: COLORS.danger },
});
