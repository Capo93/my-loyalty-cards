import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { COLORS, RADII, SPACING, TYPOGRAPHY } from '@/theme';

import { Icon, type IconName } from './Icon';

interface EmptyStateProps {
  icon: IconName;
  title: string;
  message: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, message, action }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.badge}>
        <Icon name={icon} size={28} color={COLORS.accent} />
      </View>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.message}>{message}</Text>
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingVertical: SPACING.xxxl * 2, gap: SPACING.md },
  badge: {
    width: 64,
    height: 64,
    borderRadius: RADII.card,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  title: { ...TYPOGRAPHY.headingSmall, color: COLORS.text, textAlign: 'center' },
  message: { ...TYPOGRAPHY.body, color: COLORS.textSecondary, textAlign: 'center', maxWidth: 300 },
  action: { flexDirection: 'row', marginTop: SPACING.md, minWidth: 220 },
});
