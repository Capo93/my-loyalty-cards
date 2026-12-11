import {
  CameraView,
  useCameraPermissions,
  type BarcodeScanningResult,
  type BarcodeType,
} from 'expo-camera';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { COLORS, SPACING, TYPOGRAPHY } from '@/theme';

import { ManualEntryLink } from '../components/ManualEntryLink';
import { ScanResultSheet } from '../components/ScanResultSheet';
import { Viewfinder } from '../components/Viewfinder';
import { formatCardNumber, formatFromScan, scannedSymbologyLabel } from '../code';
import { draftToParams, parseDraftParams } from '../draft';
import { useSaveCard } from '../hooks/useSaveCard';
import { cardNumberSchema } from '../schemas';

const BARCODE_TYPES: BarcodeType[] = [
  'ean13',
  'ean8',
  'upc_a',
  'upc_e',
  'code128',
  'code39',
  'code93',
  'itf14',
  'codabar',
  'qr',
  'pdf417',
  'aztec',
  'datamatrix',
];

type ScanState =
  | { status: 'scanning' }
  | { status: 'found'; result: BarcodeScanningResult }
  | { status: 'invalid' };

/** Passo 2a: scansione del codice con la fotocamera. */
export function ScanScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const draft = parseDraftParams(params);
  const { save, error } = useSaveCard(draft);
  const [permission, requestPermission] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const [scan, setScan] = useState<ScanState>({ status: 'scanning' });

  const onScanned = useCallback((result: BarcodeScanningResult) => {
    setScan(
      cardNumberSchema.safeParse(result.data).success
        ? { status: 'found', result }
        : { status: 'invalid' },
    );
  }, []);

  if (!draft) return <Redirect href="/add" />;

  const toManual = () => router.replace({ pathname: '/add/manual', params: draftToParams(draft) });
  const close = () => router.back();

  if (!permission?.granted) {
    return (
      <Screen dark gap={SPACING.xxl}>
        <TopBar
          dark
          left={
            <IconButton
              icon="close"
              variant="dark"
              accessibilityLabel="Chiudi fotocamera"
              onPress={close}
            />
          }
          step="Passo 2 di 2"
        />
        <View style={styles.permission}>
          <Text style={styles.title} accessibilityRole="header">
            Serve la fotocamera
          </Text>
          <Text style={styles.subtitle}>
            {permission && !permission.canAskAgain
              ? 'Hai negato l’accesso alla fotocamera. Abilitalo dalle impostazioni oppure inserisci il codice a mano.'
              : 'Per leggere il codice della carta l’app deve usare la fotocamera.'}
          </Text>
          {permission?.canAskAgain !== false ? (
            <View style={styles.permissionButton}>
              <Button label="Consenti fotocamera" icon="scan" onPress={requestPermission} />
            </View>
          ) : null}
          <ManualEntryLink onPress={toManual} />
        </View>
      </Screen>
    );
  }

  const scanning = scan.status === 'scanning';
  const summary =
    scan.status === 'found'
      ? `${scannedSymbologyLabel(scan.result.type)} · ${formatCardNumber(scan.result.data.trim())}`
      : null;

  return (
    <View style={styles.root}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        enableTorch={torch}
        barcodeScannerSettings={{ barcodeTypes: BARCODE_TYPES }}
        onBarcodeScanned={scanning ? onScanned : undefined}
        accessibilityLabel="Anteprima fotocamera"
      />
      <View style={styles.scrim} pointerEvents="none" />
      <Screen transparent gap={SPACING.xxl}>
        <TopBar
          dark
          left={
            <IconButton
              icon="close"
              variant="dark"
              accessibilityLabel="Chiudi fotocamera"
              onPress={close}
            />
          }
          step="Passo 2 di 2"
          right={
            <IconButton
              icon="torch"
              variant="dark"
              accessibilityLabel={torch ? 'Spegni torcia' : 'Accendi torcia'}
              selected={torch}
              onPress={() => setTorch((t) => !t)}
            />
          }
        />
        <View style={styles.texts}>
          <Text style={styles.title} accessibilityRole="header">
            Inquadra il codice
          </Text>
          <Text style={styles.subtitle}>Barcode o QR code, tieni la carta ferma</Text>
        </View>
        <View style={styles.finder}>
          <Viewfinder active={scanning} />
        </View>
        <View style={styles.bottom}>
          {!scanning ? (
            <ScanResultSheet
              summary={summary}
              onRetry={() => setScan({ status: 'scanning' })}
              onSave={() => {
                if (scan.status === 'found')
                  save(scan.result.data.trim(), formatFromScan(scan.result.type, scan.result.data));
              }}
            />
          ) : null}
          {error ? (
            <Text style={styles.error} accessibilityRole="alert">
              {error}
            </Text>
          ) : null}
          <ManualEntryLink onPress={toManual} />
        </View>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.dark },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: COLORS.dark, opacity: 0.45 },
  texts: { alignItems: 'center', gap: SPACING.sm, marginTop: SPACING.xxxl },
  title: { ...TYPOGRAPHY.title, fontSize: 22, color: COLORS.white, textAlign: 'center' },
  subtitle: {
    ...TYPOGRAPHY.body,
    fontSize: 14,
    color: COLORS.darkTextSecondary,
    textAlign: 'center',
  },
  finder: { alignItems: 'center', marginTop: SPACING.xxxl },
  bottom: { marginTop: 'auto', gap: SPACING.lg, marginHorizontal: -SPACING.sm },
  error: { ...TYPOGRAPHY.smallBold, color: COLORS.white, textAlign: 'center' },
  permission: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: SPACING.lg },
  permissionButton: { flexDirection: 'row', alignSelf: 'stretch', marginTop: SPACING.md },
});
