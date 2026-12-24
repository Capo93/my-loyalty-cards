import { useRouter } from 'expo-router';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { ExportCardsSection } from '@/features/export/components/ExportCardsSection';
import { CLOUD_PROVIDER_LABEL } from '@/services/cloudAccount';
import { confirm } from '@/services/confirm';
import { COLORS, RADII, SIZES, SPACING, TYPOGRAPHY } from '@/theme';

import { useSyncStore } from '../store/useSyncStore';
import { syncController } from '../syncController';
import { formatSyncStatus } from '../syncStatus';

/** Impostazioni (issue #3): sincronizzazione con il cloud personale dell'utente. */
export function SettingsScreen() {
  const router = useRouter();
  const { enabled, status, lastSyncAt, message } = useSyncStore();
  const provider = CLOUD_PROVIDER_LABEL;
  const busy = status === 'syncing';

  const onToggle = (value: boolean) => {
    void (value ? syncController.enable() : syncController.disable());
  };

  const onDelete = async () => {
    const ok = await confirm({
      title: 'Eliminare i dati dal cloud?',
      message: `Le carte salvate su ${provider ?? 'cloud'} verranno eliminate e la sincronizzazione sarà disattivata. Le carte su questo dispositivo restano.`,
      confirmLabel: 'Elimina',
      destructive: true,
    });
    if (ok) await syncController.deleteCloudData();
  };

  return (
    <Screen scroll gap={SPACING.xlPlus}>
      <TopBar
        left={
          <IconButton icon="back" accessibilityLabel="Indietro" onPress={() => router.back()} />
        }
      />
      <Text style={styles.title} accessibilityRole="header">
        Impostazioni
      </Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle} accessibilityRole="header">
          Sincronizzazione
        </Text>
        {provider ? (
          <>
            <View style={styles.row}>
              <Text style={styles.label}>Sincronizza con {provider}</Text>
              <Switch
                value={enabled}
                onValueChange={onToggle}
                disabled={busy}
                accessibilityLabel={`Sincronizza con ${provider}`}
                trackColor={{ true: COLORS.accent, false: COLORS.border }}
                thumbColor={COLORS.white}
              />
            </View>
            <Text
              style={[styles.status, status === 'error' && styles.error]}
              accessibilityRole={status === 'error' || status === 'offline' ? 'alert' : 'text'}
              accessibilityLiveRegion="polite"
            >
              {formatSyncStatus({ enabled, status, lastSyncAt, message })}
            </Text>
            {enabled ? (
              <Button
                label={busy ? 'Sincronizzazione…' : 'Sincronizza ora'}
                variant="secondary"
                icon="cloud"
                disabled={busy}
                onPress={() => void syncController.sync()}
              />
            ) : null}
          </>
        ) : (
          <Text style={styles.status}>
            La sincronizzazione è disponibile nell’app per iPhone e Android. Sul web le carte
            restano salvate in questo browser.
          </Text>
        )}
      </View>

      <Text style={styles.note}>
        Le carte vengono salvate solo nel tuo account
        {provider ? ` ${provider}` : ' cloud'}, in una cartella privata dell’app non visibile nei
        tuoi file. Nessun dato passa dai nostri server.
      </Text>

      <ExportCardsSection />

      {provider ? (
        <Button
          label="Elimina dati dal cloud"
          variant="neutral"
          icon="trash"
          disabled={busy}
          onPress={() => void onDelete()}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...TYPOGRAPHY.title, color: COLORS.text },
  section: {
    gap: SPACING.lg,
    padding: SPACING.xl,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surface,
  },
  sectionTitle: { ...TYPOGRAPHY.label, color: COLORS.textSecondary },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.lg,
    minHeight: SIZES.touch,
  },
  label: { ...TYPOGRAPHY.body, color: COLORS.text, flex: 1 },
  status: { ...TYPOGRAPHY.caption, color: COLORS.textSecondary },
  error: { color: COLORS.danger },
  note: { ...TYPOGRAPHY.caption, color: COLORS.textSecondary },
});
