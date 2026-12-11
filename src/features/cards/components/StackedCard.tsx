import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { COLORS, RADII, SIZES, SPACING, TYPOGRAPHY } from '@/theme';
import { lastDigits } from '@/utils/text';

import { formatLabel } from '../code';
import { cardTitle } from '../selectors';
import type { Brand, LoyaltyCard } from '../types';

interface StackedCardProps {
  card: LoyaltyCard;
  brand: Brand;
  background: string;
  /** Spostamento verso l'alto per sovrapporsi alla carta precedente. */
  overlap: number;
  onPress: (card: LoyaltyCard) => void;
}

/** Carta del ventaglio: dietro resta visibile la fascia con alias, ultime cifre e tipo. */
export function StackedCard({ card, brand, background, overlap, onPress }: StackedCardProps) {
  const title = cardTitle(card, brand);
  const last = lastDigits(card.number);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${formatLabel(card.format)} che termina con ${last}`}
      accessibilityHint="Mostra la carta"
      onPress={() => onPress(card)}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: background, marginTop: -overlap },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.top}>
        <View style={styles.titles}>
          <Text style={[styles.alias, { color: brand.onColor }]} numberOfLines={1}>
            {title}
          </Text>
          <Text style={[styles.last, { color: brand.onColor }]}>•••• {last}</Text>
        </View>
        <View style={styles.type}>
          <Text style={[styles.typeText, { color: brand.onColor }]}>
            {formatLabel(card.format)}
          </Text>
        </View>
      </View>
      <View style={styles.bottom}>
        <Text style={[styles.brand, { color: brand.onColor }]} numberOfLines={1}>
          {brand.name}
        </Text>
        <View style={styles.codeBadge}>
          <Icon name={card.format === 'qr' ? 'qr' : 'barcode'} size={30} color={COLORS.codeInk} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    height: SIZES.stackCardHeight,
    paddingVertical: 18,
    paddingHorizontal: SPACING.xxl,
    borderRadius: RADII.cardLarge,
    justifyContent: 'space-between',
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.14,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: -8 },
    elevation: 6,
  },
  pressed: { opacity: 0.92 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  titles: { flex: 1, gap: SPACING.xxs },
  alias: { ...TYPOGRAPHY.headingSmall },
  last: { ...TYPOGRAPHY.captionSemiBold },
  type: {
    height: 28,
    paddingHorizontal: SPACING.lg,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
  },
  typeText: { ...TYPOGRAPHY.smallBold },
  bottom: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  brand: { ...TYPOGRAPHY.bodyStrong, fontSize: 14, letterSpacing: 0.3, flex: 1 },
  codeBadge: {
    width: 64,
    height: 64,
    borderRadius: RADII.lg - 4,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
