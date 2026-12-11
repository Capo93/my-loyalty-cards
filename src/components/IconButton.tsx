import { Pressable, StyleSheet } from 'react-native';

import { COLORS, SIZES } from '@/theme';

import { Icon, type IconName } from './Icon';

type Variant = 'surface' | 'accent' | 'dark';

interface IconButtonProps {
  icon: IconName;
  accessibilityLabel: string;
  onPress: () => void;
  variant?: Variant;
  /** Sfondo personalizzato (es. tinta del brand), sovrascrive la variante. */
  backgroundColor?: string;
  iconColor?: string;
  selected?: boolean;
  testID?: string;
}

const VARIANTS: Record<Variant, { bg: string; fg: string }> = {
  surface: { bg: COLORS.surface, fg: COLORS.text },
  accent: { bg: COLORS.accent, fg: COLORS.white },
  dark: { bg: COLORS.darkSurface, fg: COLORS.white },
};

/** Bottone circolare 44×44 con sola icona. */
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  variant = 'surface',
  backgroundColor,
  iconColor,
  selected,
  testID,
}: IconButtonProps) {
  const palette = VARIANTS[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={selected === undefined ? undefined : { selected }}
      onPress={onPress}
      hitSlop={4}
      testID={testID}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: backgroundColor ?? palette.bg },
        pressed && styles.pressed,
      ]}
    >
      <Icon name={icon} size={20} color={iconColor ?? palette.fg} strokeWidth={2.4} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: SIZES.touch,
    height: SIZES.touch,
    borderRadius: SIZES.touch / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.75 },
});
