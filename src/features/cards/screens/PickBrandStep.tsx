import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { SearchField } from '@/components/SearchField';
import { TextField } from '@/components/TextField';
import { TopBar } from '@/components/TopBar';
import { COLORS, SPACING, TYPOGRAPHY } from '@/theme';

import { BrandOption } from '../components/BrandOption';
import { NewBrandOption } from '../components/NewBrandOption';
import { Step1Buttons } from '../components/Step1Buttons';
import { useAllBrands } from '../hooks/useCardsData';
import { useGoToStep2, type Step2Mode } from '../hooks/useGoToStep2';
import { aliasSchema, firstError } from '../schemas';
import { filterBrands } from '../selectors';
import type { Brand } from '../types';

type GridItem = Brand | 'new' | 'spacer';
const COLUMNS = 3;

/** Passo 1 (dal + della Home): scelta del brand e alias facoltativo. */
export function PickBrandStep() {
  const router = useRouter();
  const brands = useAllBrands();
  const goToStep2 = useGoToStep2();
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>();
  const [alias, setAlias] = useState('');
  const [error, setError] = useState<string>();

  const data = useMemo<GridItem[]>(() => {
    const items: GridItem[] = [...filterBrands(brands, query), 'new'];
    while (items.length % COLUMNS !== 0) items.push('spacer');
    return items;
  }, [brands, query]);

  const select = useCallback((id: string) => {
    setSelectedId(id);
    setError(undefined);
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: GridItem }) => (
      <View style={styles.cell}>
        {item === 'new' ? (
          <NewBrandOption
            onPress={() => router.push({ pathname: '/add/new-brand', params: { alias } })}
          />
        ) : item === 'spacer' ? null : (
          <BrandOption brand={item} selected={item.id === selectedId} onSelect={select} />
        )}
      </View>
    ),
    [alias, router, select, selectedId],
  );

  const next = (mode: Step2Mode) => {
    const aliasError = firstError(aliasSchema.safeParse(alias));
    if (!selectedId) {
      setError('Scegli un brand oppure creane uno nuovo.');
      return;
    }
    if (aliasError) {
      setError(aliasError);
      return;
    }
    goToStep2({ choice: { kind: 'existing', brandId: selectedId }, alias: alias.trim() }, mode);
  };

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <Screen footer={<Step1Buttons onNext={next} />}>
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={(item, i) => (typeof item === 'string' ? `${item}-${i}` : item.id)}
        numColumns={COLUMNS}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        accessibilityRole="radiogroup"
        ListHeaderComponent={
          <View style={styles.header}>
            <TopBar
              left={<IconButton icon="close" accessibilityLabel="Annulla" onPress={close} />}
              step="Passo 1 di 2"
            />
            <View style={styles.titles}>
              <Text style={styles.title} accessibilityRole="header">
                Nuova carta
              </Text>
              <Text style={styles.subtitle}>Scegli il brand della carta</Text>
            </View>
            <Button
              label="Incolla carta condivisa"
              accessibilityHint="Aggiungi una carta dal messaggio che ti hanno mandato"
              icon="clipboard"
              variant="secondary"
              onPress={() => router.push('/add/paste')}
            />
            <SearchField
              value={query}
              onChangeText={setQuery}
              placeholder="Cerca brand"
              accessibilityLabel="Cerca brand"
            />
          </View>
        }
        ListFooterComponent={
          <View style={styles.footer}>
            {error ? (
              <Text style={styles.error} accessibilityRole="alert">
                {error}
              </Text>
            ) : null}
            <TextField
              label="Alias"
              labelSuffix="(facoltativo)"
              value={alias}
              onChangeText={setAlias}
              placeholder="Es. Personale"
              hint='Utile se hai più carte dello stesso brand, es. "Laura"'
              maxLength={30}
            />
          </View>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: SPACING.md, paddingBottom: SPACING.xl },
  row: { gap: SPACING.md },
  cell: { flex: 1 },
  header: { gap: SPACING.xl, marginBottom: SPACING.xs },
  titles: { gap: SPACING.xs },
  title: { ...TYPOGRAPHY.title, color: COLORS.text },
  subtitle: { ...TYPOGRAPHY.body, fontSize: 14, color: COLORS.textSecondary },
  footer: { gap: SPACING.lg, marginTop: SPACING.sm },
  error: { ...TYPOGRAPHY.smallBold, color: COLORS.danger },
});
