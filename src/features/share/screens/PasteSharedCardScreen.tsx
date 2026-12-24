import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { TopBar } from '@/components/TopBar';
import { CardPreview } from '@/features/cards/components/CardPreview';
import { COLORS, SPACING, TYPOGRAPHY } from '@/theme';

import { useSharedCardPaste } from '../hooks/useSharedCardPaste';

/** Nuova carta da un messaggio ricevuto (issue #11): si incolla il testo e si aggiunge la carta. */
export function PasteSharedCardScreen() {
  const router = useRouter();
  const [text, setText] = useState('');
  const [pasteError, setPasteError] = useState<string>();
  const { preview, add, saveError } = useSharedCardPaste(text);

  const onChangeText = (value: string) => {
    setText(value);
    setPasteError(undefined);
  };

  const pasteFromClipboard = async () => {
    try {
      // hasStringAsync non chiede il permesso: distingue appunti vuoti da incolla non consentito.
      const hasText = await Clipboard.hasStringAsync();
      const value = hasText ? await Clipboard.getStringAsync() : '';
      if (value) {
        onChangeText(value);
      } else {
        setPasteError(
          hasText
            ? 'Incolla non consentito: tieni premuto nel campo e scegli Incolla.'
            : 'Gli appunti sono vuoti: copia prima il messaggio.',
        );
      }
    } catch {
      setPasteError('Non è stato possibile leggere gli appunti: incolla il testo nel campo.');
    }
  };

  const canAdd = preview.kind === 'card' && !preview.alreadyPresent;

  return (
    <Screen
      scroll
      gap={SPACING.xlPlus}
      footer={<Button label="Aggiungi carta" icon="check" disabled={!canAdd} onPress={add} />}
    >
      <TopBar
        left={
          <IconButton icon="back" accessibilityLabel="Indietro" onPress={() => router.back()} />
        }
      />
      <View style={styles.titles}>
        <Text style={styles.title} accessibilityRole="header">
          Incolla carta condivisa
        </Text>
        <Text style={styles.subtitle}>
          Copia tutto il messaggio che hai ricevuto e incollalo qui.
        </Text>
      </View>
      <Button
        label="Incolla"
        icon="clipboard"
        variant="secondary"
        onPress={() => void pasteFromClipboard()}
      />
      <TextField
        label="Messaggio"
        value={text}
        onChangeText={onChangeText}
        placeholder="Ti condivido la mia carta…"
        multiline
        autoCapitalize="none"
        error={pasteError ?? (preview.kind === 'invalid' ? preview.error : undefined)}
      />
      {preview.kind === 'card' ? (
        <View style={styles.preview}>
          <CardPreview brand={preview.brand} subtitle={preview.number} />
          {preview.alreadyPresent ? (
            <Text style={styles.note} accessibilityRole="alert" accessibilityLiveRegion="polite">
              Hai già questa carta di {preview.brand.name}.
            </Text>
          ) : null}
        </View>
      ) : null}
      {saveError ? (
        <Text style={styles.error} accessibilityRole="alert">
          {saveError}
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  titles: { gap: SPACING.xs },
  title: { ...TYPOGRAPHY.title, color: COLORS.text },
  subtitle: { ...TYPOGRAPHY.body, color: COLORS.textSecondary },
  preview: { gap: SPACING.md },
  note: { ...TYPOGRAPHY.caption, color: COLORS.textSecondary },
  error: { ...TYPOGRAPHY.smallBold, color: COLORS.danger },
});
