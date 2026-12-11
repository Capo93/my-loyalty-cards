import { StyleSheet, Text, View } from 'react-native';

import { IconButton } from '@/components/IconButton';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '@/theme';
import { mixColors } from '@/utils/color';

import type { Brand, LoyaltyCard } from '../types';
import { BrandMonogram } from './BrandMonogram';
import { CodeView } from './CodeView';

interface CardPanelProps {
  card: LoyaltyCard;
  brand: Brand;
  onClose: () => void;
}

/** Carta in sovraimpressione: intestazione del brand e codice su pannello bianco. */
export function CardPanel({ card, brand, onClose }: CardPanelProps) {
  return (
    <View style={[styles.card, { backgroundColor: brand.color }]}>
      <View style={styles.cardHeader}>
        <BrandMonogram brand={brand} size="sm" />
        <View style={styles.cardTitles}>
          <Text style={[styles.brandName, { color: brand.onColor }]} numberOfLines={1}>
            {brand.name}
          </Text>
          {card.alias ? (
            <Text style={[styles.alias, { color: brand.onColor }]} numberOfLines={1}>
              {card.alias}
            </Text>
          ) : null}
        </View>
        <IconButton
          icon="close"
          accessibilityLabel="Chiudi"
          onPress={onClose}
          backgroundColor={mixColors(brand.color, COLORS.white, 0.3)}
          iconColor={brand.onColor}
        />
      </View>
      <View style={styles.codePanel}>
        <CodeView
          number={card.number}
          format={card.format}
          size={card.format === 'qr' ? 180 : 120}
        />
      </View>
      <Text style={[styles.hint, { color: brand.onColor }]}>Mostra il codice alla cassa</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 18, padding: SPACING.xxl, borderRadius: RADII.sheet },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.lg },
  cardTitles: { flex: 1 },
  brandName: { ...TYPOGRAPHY.headingSmall, fontSize: 16 },
  alias: { ...TYPOGRAPHY.captionSemiBold },
  codePanel: {
    alignItems: 'center',
    paddingTop: SPACING.xxxl,
    paddingHorizontal: 18,
    paddingBottom: 18,
    borderRadius: RADII.card,
    backgroundColor: COLORS.white,
  },
  hint: { ...TYPOGRAPHY.captionSemiBold, textAlign: 'center' },
});
