import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { SearchField } from '@/components/SearchField';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '@/theme';

import { BrandTile } from '../components/BrandTile';
import { useBrandSummaries } from '../hooks/useCardsData';
import { useStorageStatus } from '../store/useStorageStatus';
import { countLabel, filterSummaries } from '../selectors';
import type { BrandSummary } from '../types';

type GridItem = BrandSummary | { placeholder: true };

const isPlaceholder = (item: GridItem): item is { placeholder: true } => 'placeholder' in item;

export function HomeScreen() {
  const router = useRouter();
  const summaries = useBrandSummaries();
  const storage = useStorageStatus();
  const [query, setQuery] = useState('');

  const cardCount = useMemo(() => summaries.reduce((n, s) => n + s.cards.length, 0), [summaries]);
  const data = useMemo<GridItem[]>(() => {
    const visible: GridItem[] = filterSummaries(summaries, query);
    // Riempie la griglia a 2 colonne per non allargare l'ultimo riquadro.
    return visible.length % 2 === 1 ? [...visible, { placeholder: true }] : visible;
  }, [summaries, query]);

  const openAdd = useCallback(() => router.push('/add'), [router]);
  const openSettings = useCallback(() => router.push('/settings'), [router]);

  const openBrand = useCallback(
    ({ brand, cards }: BrandSummary) => {
      const [first] = cards;
      if (cards.length === 1 && first) {
        router.push({ pathname: '/card/[cardId]', params: { cardId: first.id } });
      } else {
        router.push({ pathname: '/brand/[brandId]', params: { brandId: brand.id } });
      }
    },
    [router],
  );

  const renderItem = useCallback(
    ({ item }: { item: GridItem }) =>
      isPlaceholder(item) ? (
        <View style={styles.cell} />
      ) : (
        <View style={styles.cell}>
          <BrandTile summary={item} onPress={openBrand} />
        </View>
      ),
    [openBrand],
  );

  const hasCards = summaries.length > 0;

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.titles}>
          <Text style={styles.title} accessibilityRole="header">
            Carte
          </Text>
          <Text style={styles.count}>{countLabel(cardCount, summaries.length)}</Text>
        </View>
        <View style={styles.actions}>
          <IconButton
            icon="cloud"
            accessibilityLabel="Impostazioni e sincronizzazione"
            onPress={openSettings}
          />
          <IconButton
            icon="plus"
            variant="accent"
            accessibilityLabel="Aggiungi carta"
            onPress={openAdd}
          />
        </View>
      </View>

      {storage.status !== 'ok' ? (
        <Text style={styles.warning} accessibilityRole="alert">
          {storage.status === 'failed'
            ? 'Non è stato possibile leggere le carte salvate.'
            : 'Alcune carte salvate non erano leggibili e sono state escluse.'}
          {storage.backupSaved ? ' Una copia dei dati originali è stata conservata.' : ''}
        </Text>
      ) : null}

      {hasCards ? (
        <>
          <SearchField
            value={query}
            onChangeText={setQuery}
            placeholder="Cerca una carta o un brand"
            accessibilityLabel="Cerca carte"
          />
          <FlatList
            data={data}
            renderItem={renderItem}
            keyExtractor={(item) => (isPlaceholder(item) ? 'placeholder' : item.brand.id)}
            numColumns={2}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.grid}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            ListEmptyComponent={
              <EmptyState
                icon="search"
                title="Nessun risultato"
                message={`Nessuna carta o brand corrisponde a "${query.trim()}".`}
              />
            }
          />
        </>
      ) : (
        <EmptyState
          icon="cards"
          title="Nessuna carta salvata"
          message="Aggiungi la tua prima carta fedeltà: scansiona il codice o inseriscilo a mano."
          action={<Button label="Aggiungi una carta" icon="plus" onPress={openAdd} />}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titles: { gap: SPACING.xxs, flex: 1 },
  actions: { flexDirection: 'row', gap: SPACING.md },
  title: { ...TYPOGRAPHY.display, color: COLORS.text },
  count: { ...TYPOGRAPHY.caption, color: COLORS.textSecondary },
  grid: { gap: SPACING.lg, paddingTop: SPACING.xs, paddingBottom: SPACING.xxxl },
  row: { gap: SPACING.lg },
  cell: { flex: 1 },
  warning: {
    ...TYPOGRAPHY.captionSemiBold,
    color: COLORS.danger,
    backgroundColor: COLORS.dangerSoft,
    padding: SPACING.lg,
    borderRadius: RADII.md,
  },
});
