import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '@/theme';

import { useExportCards } from '../hooks/useExportCards';
import { useImportCards } from '../hooks/useImportCards';

/** Sezione "Export e import" delle impostazioni (issue #10). */
export function ExportImportSection() {
  const exporter = useExportCards();
  const importer = useImportCards();
  const exporting = exporter.status === 'exporting';
  const importing = importer.status === 'importing';
  const { cardCount } = exporter;
  const description =
    cardCount === 0
      ? 'Non ci sono ancora carte da esportare.'
      : `Crea un file JSON con ${cardCount === 1 ? 'la tua carta' : `le tue ${cardCount} carte`}, da salvare o inviare a qualcuno.`;

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        Export e import
      </Text>
      <Text style={styles.text}>{description}</Text>
      <Button
        label={exporting ? 'Esportazione…' : 'Esporta carte'}
        variant="secondary"
        icon="share"
        disabled={exporting || importing || cardCount === 0}
        onPress={() => void exporter.exportCards()}
      />
      {exporter.status === 'error' && exporter.message ? (
        <Text
          style={[styles.text, styles.error]}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
        >
          {exporter.message}
        </Text>
      ) : null}
      <Button
        label={importing ? 'Importazione…' : 'Importa carte'}
        variant="secondary"
        icon="download"
        disabled={exporting || importing}
        onPress={() => void importer.importCards()}
      />
      {importer.message ? (
        <Text
          style={[styles.text, importer.status === 'error' && styles.error]}
          accessibilityRole={importer.status === 'error' ? 'alert' : 'text'}
          accessibilityLiveRegion="polite"
        >
          {importer.message}
        </Text>
      ) : null}
      <View style={styles.info}>
        <Icon name="info" size={16} color={COLORS.textSecondary} />
        <Text style={[styles.text, styles.infoText]}>
          L’import aggiunge le carte del file che mancano su questo dispositivo. Se una carta ha lo
          stesso brand e lo stesso codice di una già presente viene saltata: le carte esistenti non
          vengono mai modificate né eliminate.
        </Text>
      </View>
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
  info: { flexDirection: 'row', gap: SPACING.sm, alignItems: 'flex-start' },
  infoText: { flex: 1 },
});
