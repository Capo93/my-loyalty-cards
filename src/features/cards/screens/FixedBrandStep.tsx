import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { TopBar } from '@/components/TopBar';
import { COLORS, SPACING, TYPOGRAPHY } from '@/theme';

import { CardPreview } from '../components/CardPreview';
import { Step1Buttons } from '../components/Step1Buttons';
import { useBrandCards } from '../hooks/useCardsData';
import { useGoToStep2, type Step2Mode } from '../hooks/useGoToStep2';
import { aliasSchema, firstError } from '../schemas';
import type { Brand } from '../types';

/** Passo 1c (dal + del dettaglio brand): brand fisso, si chiede solo l'alias. */
export function FixedBrandStep({ brand }: { brand: Brand }) {
  const router = useRouter();
  const goToStep2 = useGoToStep2();
  const existing = useBrandCards(brand.id);
  const [alias, setAlias] = useState('');
  const [error, setError] = useState<string>();

  const next = (mode: Step2Mode) => {
    const aliasError = firstError(aliasSchema.safeParse(alias));
    if (aliasError) {
      setError(aliasError);
      return;
    }
    goToStep2({ choice: { kind: 'existing', brandId: brand.id }, alias: alias.trim() }, mode);
  };

  return (
    <Screen scroll gap={SPACING.xxl} footer={<Step1Buttons onNext={next} />}>
      <TopBar
        left={
          <IconButton icon="back" accessibilityLabel="Indietro" onPress={() => router.back()} />
        }
        step="Passo 1 di 2"
      />
      <Text style={styles.title} accessibilityRole="header">
        Nuova carta
      </Text>
      <CardPreview
        brand={brand}
        locked
        height={170}
        subtitle={`${existing.length + 1}ª carta di questo brand`}
      />
      <TextField
        label="Alias"
        value={alias}
        onChangeText={(v) => {
          setAlias(v);
          setError(undefined);
        }}
        placeholder="Es. Mamma, Ufficio…"
        hint={`Serve a distinguerla dalle altre carte ${brand.name}`}
        error={error}
        highlighted
        autoFocus
        maxLength={30}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...TYPOGRAPHY.title, color: COLORS.text },
});
