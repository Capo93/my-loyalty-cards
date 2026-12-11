import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COLORS, SPACING } from '@/theme';

interface ScreenProps {
  children: ReactNode;
  /** Bottoni fissi in basso (sopra la tastiera). */
  footer?: ReactNode;
  /** Contenuto scorrevole (form). Le liste usano invece FlatList dentro uno Screen non scorrevole. */
  scroll?: boolean;
  dark?: boolean;
  /** Sfondo trasparente (es. sopra la fotocamera). */
  transparent?: boolean;
  gap?: number;
}

/** Contenitore di schermata: safe area, tastiera e margini del mockup. */
export function Screen({
  children,
  footer,
  scroll = false,
  dark = false,
  transparent = false,
  gap = SPACING.xl,
}: ScreenProps) {
  const background = transparent ? 'transparent' : dark ? COLORS.dark : COLORS.background;
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: background }]} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.select({ ios: 'padding', default: undefined })}
      >
        {scroll ? (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={[styles.content, { gap }]}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.flex, styles.content, { gap }]}>{children}</View>
        )}
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  content: {
    paddingHorizontal: SPACING.screenHorizontal,
    paddingTop: SPACING.screenTop,
    paddingBottom: SPACING.xl,
  },
  footer: {
    flexDirection: 'row',
    gap: SPACING.md,
    paddingHorizontal: SPACING.screenHorizontal,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl,
  },
});
