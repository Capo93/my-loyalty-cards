import { Pressable, StyleSheet, Text } from 'react-native';

import { COLORS, RADII, SIZES, SPACING, TYPOGRAPHY } from '@/theme';

import { Icon, type IconName } from './Icon';

type Variant = 'primary' | 'secondary' | 'neutral' | 'dangerOnDark';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: IconName;
  disabled?: boolean;
  accessibilityHint?: string;
  testID?: string;
}

const VARIANTS: Record<Variant, { bg: string; fg: string }> = {
  primary: { bg: COLORS.accent, fg: COLORS.white },
  secondary: { bg: COLORS.accentSoft, fg: COLORS.accentSoftText },
  neutral: { bg: COLORS.surface, fg: COLORS.text },
  dangerOnDark: { bg: COLORS.white, fg: COLORS.danger },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  accessibilityHint,
  testID,
}: ButtonProps) {
  const palette = VARIANTS[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      accessibilityHint={accessibilityHint}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: palette.bg },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {icon ? <Icon name={icon} size={18} color={palette.fg} strokeWidth={2.2} /> : null}
      <Text style={[styles.label, { color: palette.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: SIZES.button,
    borderRadius: RADII.lg,
    paddingHorizontal: SPACING.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  label: { ...TYPOGRAPHY.button },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.45 },
});
