import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { TopBar } from '@/components/TopBar';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '@/theme';

import { CodeView } from '../components/CodeView';
import { FormatToggle } from '../components/FormatToggle';
import { parseDraftParams, resolveDraftBrand } from '../draft';
import { useSaveCard } from '../hooks/useSaveCard';
import { firstError, manualNumberSchema } from '../schemas';
import { useCardsStore } from '../store/useCardsStore';
import type { CodeFormat } from '../types';

/** Passo 2b: inserimento manuale con anteprima del codice generato. */
export function ManualEntryScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const brands = useCardsStore((s) => s.brands);
  const draft = parseDraftParams(params);
  const { save, error: saveError } = useSaveCard(draft);
  const [format, setFormat] = useState<CodeFormat>('barcode');
  const [number, setNumber] = useState('');
  const [error, setError] = useState<string>();

  const brand = draft ? resolveDraftBrand(draft.choice, brands) : undefined;
  if (!draft || !brand) return <Redirect href="/add" />;

  const valid = manualNumberSchema.safeParse(number).success;
  const subtitle = draft.alias ? `${brand.name} · ${draft.alias}` : brand.name;

  const onSave = () => {
    const result = manualNumberSchema.safeParse(number);
    const message = firstError(result);
    setError(message);
    if (result.success) save(result.data, format);
  };

  return (
    <Screen
      scroll
      gap={SPACING.xlPlus}
      footer={<Button label="Salva carta" icon="check" onPress={onSave} testID="save-card" />}
    >
      <TopBar
        left={
          <IconButton icon="back" accessibilityLabel="Indietro" onPress={() => router.back()} />
        }
        step="Passo 2 di 2"
      />
      <View style={styles.titles}>
        <Text style={styles.title} accessibilityRole="header">
          Inserisci il codice
        </Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      <FormatToggle value={format} onChange={setFormat} />
      <TextField
        label="Numero carta"
        value={number}
        onChangeText={(v) => {
          setNumber(v.replace(/\s/g, ''));
          setError(undefined);
        }}
        keyboardType="number-pad"
        placeholder="Es. 8012345674821"
        hint="Lo trovi sotto il codice a barre, sul retro della carta"
        error={error ?? saveError}
        highlighted
        large
        autoFocus
        maxLength={40}
        returnKeyType="done"
        onSubmitEditing={onSave}
        testID="card-number"
      />
      <View style={styles.previewSection}>
        <Text style={styles.label}>Anteprima</Text>
        <View style={styles.preview}>
          {valid ? (
            <CodeView number={number} format={format} size={format === 'qr' ? 156 : 110} />
          ) : (
            <Text style={styles.placeholder}>
              Digita il numero per vedere l&apos;anteprima del codice
            </Text>
          )}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  titles: { gap: SPACING.xs },
  title: { ...TYPOGRAPHY.title, color: COLORS.text },
  subtitle: { ...TYPOGRAPHY.body, fontSize: 14, color: COLORS.textSecondary },
  previewSection: { gap: SPACING.md - 2 },
  label: { ...TYPOGRAPHY.label, color: COLORS.text },
  preview: {
    minHeight: 196,
    padding: 18,
    borderRadius: RADII.card,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: { ...TYPOGRAPHY.caption, color: COLORS.textSecondary, textAlign: 'center' },
});
