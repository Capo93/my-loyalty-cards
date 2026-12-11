import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { COLORS, SIZES, SPACING, TYPOGRAPHY } from '@/theme';
import { stackTone } from '@/utils/color';
import { pluralize } from '@/utils/text';

import { BrandMonogram } from '../components/BrandMonogram';
import { StackedCard } from '../components/StackedCard';
import { useBrand, useBrandCards } from '../hooks/useCardsData';
import type { LoyaltyCard } from '../types';

/** Sovrapposizione tra carte: di quelle dietro resta visibile una fascia di 72 pt. */
const OVERLAP = SIZES.stackCardHeight - SIZES.stackVisibleStrip;

export function BrandDetailScreen() {
  const { brandId } = useLocalSearchParams<{ brandId: string }>();
  const router = useRouter();
  const brand = useBrand(brandId);
  const cards = useBrandCards(brandId);

  const openCard = useCallback(
    (card: LoyaltyCard) => router.push({ pathname: '/card/[cardId]', params: { cardId: card.id } }),
    [router],
  );

  if (!brand || cards.length === 0) return <Redirect href="/" />;

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <Screen scroll gap={SPACING.xxl}>
      <TopBar
        left={<IconButton icon="back" accessibilityLabel="Indietro" onPress={goBack} />}
        right={
          <IconButton
            icon="plus"
            variant="accent"
            accessibilityLabel={`Aggiungi carta ${brand.name}`}
            onPress={() => router.push({ pathname: '/add', params: { brandId: brand.id } })}
          />
        }
      />
      <View style={styles.heading}>
        <BrandMonogram brand={brand} size="xl" />
        <View style={styles.titles}>
          <Text style={styles.title} accessibilityRole="header">
            {brand.name}
          </Text>
          <Text style={styles.subtitle}>
            {pluralize(cards.length, 'carta salvata', 'carte salvate')}
          </Text>
        </View>
      </View>
      <View style={styles.section}>
        <Text style={styles.overline}>Le tue carte</Text>
        <View>
          {cards.map((card, i) => (
            <StackedCard
              key={card.id}
              card={card}
              brand={brand}
              background={stackTone(brand.color, cards.length - 1 - i)}
              overlap={i === 0 ? 0 : OVERLAP}
              onPress={openCard}
            />
          ))}
        </View>
      </View>
      <Text style={styles.note}>Tocca una carta del ventaglio per mostrarla alla cassa.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  titles: { flex: 1, gap: SPACING.xxs },
  title: { ...TYPOGRAPHY.heading, color: COLORS.text },
  subtitle: { ...TYPOGRAPHY.bodySemiBold, fontSize: 14, color: COLORS.textSecondary },
  section: { gap: SPACING.lg },
  overline: { ...TYPOGRAPHY.overline, color: COLORS.textSecondary },
  note: { ...TYPOGRAPHY.caption, color: COLORS.textSecondary, lineHeight: 20 },
});
