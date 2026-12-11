import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { TopBar } from '@/components/TopBar';
import { COLORS, RADII, SIZES, SPACING, TYPOGRAPHY } from '@/theme';
import { monogram, normalizeForSearch } from '@/utils/text';

import { CardPreview } from '../components/CardPreview';
import { Step1Buttons } from '../components/Step1Buttons';
import { SwatchPicker } from '../components/SwatchPicker';
import { DEFAULT_SWATCH_KEY, findSwatch } from '../catalog';
import { useGoToStep2, type Step2Mode } from '../hooks/useGoToStep2';
import { aliasSchema, brandNameSchema, firstError } from '../schemas';
import { useCardsStore } from '../store/useCardsStore';

/** Passo 1b: brand non presente, con anteprima live. */
export function NewBrandScreen() {
  const params = useLocalSearchParams<{ alias?: string }>();
  const router = useRouter();
  const brands = useCardsStore((s) => s.brands);
  const goToStep2 = useGoToStep2();
  const [name, setName] = useState('');
  const [swatchKey, setSwatchKey] = useState(DEFAULT_SWATCH_KEY);
  const [alias, setAlias] = useState(params.alias ?? '');
  const [nameError, setNameError] = useState<string>();
  const [aliasError, setAliasError] = useState<string>();

  const swatch = findSwatch(swatchKey);
  const previewName = name.trim() || 'Nome brand';

  const next = (mode: Step2Mode) => {
    const nameResult = brandNameSchema.safeParse(name);
    let nError = firstError(nameResult);
    if (!nError && brands.some((b) => normalizeForSearch(b.name) === normalizeForSearch(name))) {
      nError = "Questo brand esiste già: sceglilo dall'elenco.";
    }
    const aError = firstError(aliasSchema.safeParse(alias));
    setNameError(nError);
    setAliasError(aError);
    if (nError || aError) return;
    goToStep2({ choice: { kind: 'new', name: name.trim(), swatchKey }, alias: alias.trim() }, mode);
  };

  return (
    <Screen scroll gap={SPACING.xlPlus} footer={<Step1Buttons onNext={next} />}>
      <TopBar
        left={
          <IconButton icon="back" accessibilityLabel="Indietro" onPress={() => router.back()} />
        }
        step="Passo 1 di 2"
      />
      <Text style={styles.title} accessibilityRole="header">
        Nuovo brand
      </Text>
      <CardPreview
        brand={{
          name: previewName,
          monogram: monogram(previewName),
          color: swatch.color,
          onColor: swatch.onColor,
        }}
        subtitle="Anteprima"
      />
      <TextField
        label="Nome brand"
        value={name}
        onChangeText={(v) => {
          setName(v);
          setNameError(undefined);
        }}
        placeholder="Es. Bottega Rosa"
        autoCapitalize="words"
        error={nameError}
        maxLength={40}
      />
      <SwatchPicker value={swatchKey} onChange={setSwatchKey} />
      {/* Loghi reali rinviati (punto aperto della issue): il riquadro resta visibile ma disattivato. */}
      <View
        style={styles.logo}
        accessible
        accessibilityRole="button"
        accessibilityState={{ disabled: true }}
        accessibilityLabel="Aggiungi logo, facoltativo, disponibile in una prossima versione"
      >
        <Icon name="image" size={20} color={COLORS.textSecondary} />
        <Text style={styles.logoText}>Aggiungi logo</Text>
        <Text style={styles.logoNote}>presto disponibile</Text>
      </View>
      <TextField
        label="Alias"
        labelSuffix="(facoltativo)"
        value={alias}
        onChangeText={setAlias}
        placeholder="Es. Personale"
        error={aliasError}
        maxLength={30}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...TYPOGRAPHY.title, color: COLORS.text },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
    minHeight: SIZES.button,
    paddingHorizontal: 14,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.borderDashed,
    opacity: 0.6,
  },
  logoText: { ...TYPOGRAPHY.bodySemiBold, color: COLORS.text, flex: 1 },
  logoNote: { ...TYPOGRAPHY.small, color: COLORS.textSecondary },
});
