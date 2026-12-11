import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '@/theme';

interface ScanResultSheetProps {
  /** null = codice letto ma non utilizzabile. */
  summary: string | null;
  onRetry: () => void;
  onSave: () => void;
}

/** Pannello in basso a codice riconosciuto: formato e numero, Riprova / Salva carta. */
export function ScanResultSheet({ summary, onRetry, onSave }: ScanResultSheetProps) {
  const ok = summary !== null;
  return (
    <View style={styles.sheet} accessibilityViewIsModal accessibilityLiveRegion="polite">
      <View style={styles.row}>
        <View style={[styles.badge, !ok && styles.badgeError]}>
          <Icon
            name={ok ? 'check' : 'close'}
            size={20}
            color={ok ? COLORS.successIcon : COLORS.danger}
            strokeWidth={2.6}
          />
        </View>
        <View style={styles.texts}>
          <Text style={styles.title} accessibilityRole="header">
            {ok ? 'Codice rilevato' : 'Codice non riconosciuto'}
          </Text>
          <Text style={styles.detail}>
            {ok ? summary : 'Riprova o inserisci il numero a mano.'}
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        <Button label="Riprova" variant="neutral" onPress={onRetry} />
        {ok ? <Button label="Salva carta" onPress={onSave} testID="save-scanned" /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    padding: SPACING.xxl,
    borderRadius: RADII.sheet,
    backgroundColor: COLORS.white,
    gap: SPACING.xl,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.lg },
  badge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeError: { backgroundColor: COLORS.dangerSoft },
  texts: { flex: 1, gap: SPACING.xxs },
  title: {
    ...TYPOGRAPHY.bodyStrong,
    fontFamily: TYPOGRAPHY.headingSmall.fontFamily,
    color: COLORS.text,
  },
  detail: { ...TYPOGRAPHY.caption, color: COLORS.textSecondary },
  actions: { flexDirection: 'row', gap: SPACING.md },
});
