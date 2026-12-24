import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { COLORS, RADII, SIZES, SPACING, TYPOGRAPHY } from '@/theme';

interface TextFieldProps extends Pick<
  TextInputProps,
  | 'value'
  | 'onChangeText'
  | 'placeholder'
  | 'keyboardType'
  | 'autoFocus'
  | 'autoCapitalize'
  | 'maxLength'
  | 'onSubmitEditing'
  | 'returnKeyType'
  | 'multiline'
> {
  label: string;
  /** Testo grigio accanto all'etichetta, es. "(facoltativo)". */
  labelSuffix?: string;
  hint?: string;
  error?: string;
  /** Bordo blu: campo in evidenza (passo 1c, numero carta). */
  highlighted?: boolean;
  large?: boolean;
  testID?: string;
}

export function TextField({
  label,
  labelSuffix,
  hint,
  error,
  highlighted = false,
  large = false,
  testID,
  ...inputProps
}: TextFieldProps) {
  const accessibilityLabel = labelSuffix ? `${label} ${labelSuffix}` : label;
  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}
        {labelSuffix ? <Text style={styles.suffix}> {labelSuffix}</Text> : null}
      </Text>
      <TextInput
        {...inputProps}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={error ?? hint}
        placeholderTextColor={COLORS.placeholder}
        testID={testID}
        style={[
          styles.input,
          large && styles.inputLarge,
          inputProps.multiline && styles.multiline,
          highlighted && styles.highlighted,
          error ? styles.errorBorder : null,
        ]}
      />
      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite" accessibilityRole="alert">
          {error}
        </Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: SPACING.sm },
  label: { ...TYPOGRAPHY.label, color: COLORS.text },
  suffix: { fontFamily: TYPOGRAPHY.caption.fontFamily, color: COLORS.textSecondary },
  input: {
    minHeight: SIZES.input,
    paddingHorizontal: SPACING.md + SPACING.xs,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    ...TYPOGRAPHY.body,
    color: COLORS.text,
  },
  inputLarge: {
    minHeight: 52,
    ...TYPOGRAPHY.bodySemiBold,
    fontSize: 17,
    letterSpacing: 1.5,
  },
  multiline: {
    minHeight: SIZES.input * 3,
    paddingVertical: SPACING.md,
    textAlignVertical: 'top',
  },
  highlighted: { borderWidth: 2, borderColor: COLORS.accent },
  errorBorder: { borderColor: COLORS.danger },
  hint: { ...TYPOGRAPHY.small, color: COLORS.textSecondary },
  error: { ...TYPOGRAPHY.smallBold, color: COLORS.danger },
});
