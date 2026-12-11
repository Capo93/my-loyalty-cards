import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { TopBar } from '@/components/TopBar';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '@/theme';

import { CardPreview } from '../components/CardPreview';
import { CodeView } from '../components/CodeView';
import { FormatToggle } from '../components/FormatToggle';
import { MAX_LINEAR_LENGTH } from '../code';
import { aliasSchema, cardNumberSchema, firstError } from '../schemas';
import { useCardsStore } from '../store/useCardsStore';
import type { Brand, LoyaltyCard } from '../types';

const LONG_BARCODE_ERROR = `Un barcode può avere al massimo ${MAX_LINEAR_LENGTH} caratteri: usa il QR code`;

/** Form di modifica: alias, numero e formato. Il brand resta fisso. */
export function EditCardForm({ card, brand }: { card: LoyaltyCard; brand: Brand }) {
  const router = useRouter();
  const updateCard = useCardsStore((s) => s.updateCard);
  const [alias, setAlias] = useState(card.alias);
  const [number, setNumber] = useState(card.number);
  const [format, setFormat] = useState(card.format);
  const [aliasError, setAliasError] = useState<string>();
  const [numberError, setNumberError] = useState<string>();
  const numericOnly = /^\d+$/.test(card.number);

  const onSave = () => {
    const a = aliasSchema.safeParse(alias);
    const n = cardNumberSchema.safeParse(number);
    const tooLong = n.success && format === 'barcode' && n.data.length > MAX_LINEAR_LENGTH;
    setAliasError(firstError(a));
    setNumberError(tooLong ? LONG_BARCODE_ERROR : firstError(n));
    if (!a.success || !n.success || tooLong) return;
    updateCard(card.id, { alias: a.data, number: n.data, format });
    router.back();
  };

  const validNumber =
    cardNumberSchema.safeParse(number).success &&
    !(format === 'barcode' && number.trim().length > MAX_LINEAR_LENGTH);

  return (
    <Screen
      scroll
      gap={SPACING.xlPlus}
      footer={<Button label="Salva modifiche" icon="check" onPress={onSave} />}
    >
      <TopBar
        left={
          <IconButton icon="close" accessibilityLabel="Annulla" onPress={() => router.back()} />
        }
      />
      <Text style={styles.title} accessibilityRole="header">
        Modifica carta
      </Text>
      <CardPreview brand={brand} locked subtitle={alias.trim() || 'Senza alias'} height={130} />
      <TextField
        label="Alias"
        labelSuffix="(facoltativo)"
        value={alias}
        onChangeText={setAlias}
        placeholder="Es. Personale"
        error={aliasError}
        maxLength={30}
      />
      <FormatToggle value={format} onChange={setFormat} />
      <TextField
        label="Numero carta"
        value={number}
        onChangeText={setNumber}
        keyboardType={numericOnly ? 'number-pad' : 'default'}
        autoCapitalize="none"
        error={numberError}
        large
        maxLength={256}
      />
      <View style={styles.preview}>
        {validNumber ? (
          <CodeView number={number.trim()} format={format} size={format === 'qr' ? 156 : 110} />
        ) : (
          <Text style={styles.placeholder}>Inserisci un numero valido per vedere il codice</Text>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...TYPOGRAPHY.title, color: COLORS.text },
  preview: {
    minHeight: 180,
    padding: 18,
    borderRadius: RADII.card,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  placeholder: { ...TYPOGRAPHY.caption, color: COLORS.textSecondary, textAlign: 'center' },
});
