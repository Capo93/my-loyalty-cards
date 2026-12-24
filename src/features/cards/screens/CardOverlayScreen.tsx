import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { Slider } from '@/components/Slider';
import { useShareCard } from '@/features/share/hooks/useShareCard';
import { useScreenBrightness } from '@/hooks/useScreenBrightness';
import { confirm } from '@/services/confirm';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '@/theme';

import { CardPanel } from '../components/CardPanel';
import { PageDots } from '../components/PageDots';
import { useBrand, useBrandCards, useCard } from '../hooks/useCardsData';
import { cardTitle } from '../selectors';
import { useCardsStore } from '../store/useCardsStore';
import type { LoyaltyCard } from '../types';

export function CardOverlayScreen() {
  const { cardId } = useLocalSearchParams<{ cardId: string }>();
  const router = useRouter();
  const initialCard = useCard(cardId);
  // Il brand si fissa all'apertura: se la carta corrente viene eliminata si resta sulle altre.
  const [brandId] = useState(initialCard?.brandId);
  const brand = useBrand(brandId);
  const cards = useBrandCards(brandId);
  const { share, message: shareFeedback } = useShareCard();
  const deleteCard = useCardsStore((s) => s.deleteCard);
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<LoyaltyCard>>(null);
  const [currentId, setCurrentId] = useState(cardId);
  const { available, value, setValue } = useScreenBrightness();

  const index = Math.max(
    0,
    cards.findIndex((c) => c.id === currentId),
  );
  const current = cards[index];

  const close = useCallback(
    () => (router.canGoBack() ? router.back() : router.replace('/')),
    [router],
  );

  // onScroll e non onMomentumScrollEnd: react-native-web non emette il secondo,
  // e su iOS non scatta se si rilascia il dito senza velocità.
  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const page = Math.round(e.nativeEvent.contentOffset.x / width);
      const next = cards[page];
      if (next && next.id !== currentId) setCurrentId(next.id);
    },
    [cards, currentId, width],
  );

  const onDelete = useCallback(async () => {
    if (!current || !brand) return;
    const ok = await confirm({
      title: 'Eliminare la carta?',
      message: `${cardTitle(current, brand)} verrà rimossa da questo dispositivo.`,
      confirmLabel: 'Elimina',
      destructive: true,
    });
    if (!ok) return;
    const remaining = cards.filter((c) => c.id !== current.id);
    deleteCard(current.id);
    const nextIndex = Math.min(index, remaining.length - 1);
    const next = remaining[nextIndex];
    if (!next) {
      router.dismissTo('/');
      return;
    }
    setCurrentId(next.id);
    requestAnimationFrame(() =>
      listRef.current?.scrollToIndex({ index: nextIndex, animated: false }),
    );
  }, [brand, cards, current, deleteCard, index, router]);

  const renderItem = useCallback(
    ({ item }: { item: LoyaltyCard }) =>
      brand ? (
        <View style={{ width, paddingHorizontal: SPACING.screenHorizontal }}>
          <CardPanel card={item} brand={brand} onClose={close} />
        </View>
      ) : null,
    [brand, close, width],
  );

  const getItemLayout = useMemo(
    () => (_: unknown, i: number) => ({ length: width, offset: width * i, index: i }),
    [width],
  );

  if (!brand || cards.length === 0 || !current) return <Redirect href="/" />;

  const percent = Math.round(value * 100);

  return (
    <Screen dark gap={SPACING.xxl}>
      <View style={styles.brightness}>
        <Icon name="sunDim" size={18} color={COLORS.white} />
        <Slider
          value={value}
          onChange={setValue}
          accessibilityLabel="Luminosità schermo"
          disabled={!available}
        />
        <Icon name="sun" size={18} color={COLORS.white} />
        <Text style={styles.percent}>{available ? `${percent}%` : '—'}</Text>
      </View>
      {!available ? (
        <Text style={styles.unavailable}>
          Regola la luminosità dalle impostazioni del dispositivo.
        </Text>
      ) : null}

      <View style={styles.pager}>
        <FlatList
          ref={listRef}
          data={cards}
          keyExtractor={(c) => c.id}
          renderItem={renderItem}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={index}
          getItemLayout={getItemLayout}
          onScroll={onScroll}
          scrollEventThrottle={16}
          testID="card-pager"
          style={styles.list}
        />
      </View>
      <PageDots count={cards.length} index={index} />

      <View style={styles.footer}>
        {cards.length === 1 ? (
          <Button
            label="Aggiungi un'altra carta"
            accessibilityHint={`Nuova carta ${brand.name}`}
            icon="plus"
            variant="secondary"
            onPress={() => router.push({ pathname: '/add', params: { brandId: brand.id } })}
          />
        ) : null}
        <Button
          label="Condividi"
          accessibilityHint={`Invia i dati della carta ${brand.name} a un'altra persona`}
          icon="share"
          variant="secondary"
          onPress={() => void share(brand, current)}
        />
        {shareFeedback ? (
          <Text
            style={[styles.feedback, shareFeedback.error && styles.feedbackError]}
            accessibilityRole={shareFeedback.error ? 'alert' : 'text'}
            accessibilityLiveRegion="polite"
          >
            {shareFeedback.text}
          </Text>
        ) : null}
        <View style={styles.actions}>
          <Button
            label="Modifica"
            icon="edit"
            onPress={() =>
              router.push({ pathname: '/edit/[cardId]', params: { cardId: current.id } })
            }
          />
          <Button label="Elimina" icon="trash" variant="dangerOnDark" onPress={onDelete} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brightness: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
    minHeight: 52,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADII.sheet,
    backgroundColor: COLORS.darkSurface,
  },
  percent: { ...TYPOGRAPHY.label, color: COLORS.white, width: 40, textAlign: 'right' },
  unavailable: {
    ...TYPOGRAPHY.small,
    color: COLORS.darkTextSecondary,
    textAlign: 'center',
    marginTop: -SPACING.md,
  },
  pager: { marginHorizontal: -SPACING.screenHorizontal },
  list: { flexGrow: 0 },
  footer: { gap: SPACING.lg, marginTop: 'auto' },
  actions: { flexDirection: 'row', gap: SPACING.lg },
  feedback: { ...TYPOGRAPHY.small, color: COLORS.darkTextSecondary, textAlign: 'center' },
  feedbackError: { color: COLORS.white },
});
