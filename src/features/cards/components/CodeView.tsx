import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { COLORS, SPACING, TYPOGRAPHY } from '@/theme';

import { buildCode, formatCardNumber, formatLabel } from '../code';
import type { CodeFormat } from '../types';

interface CodeViewProps {
  number: string;
  format: CodeFormat;
  /** Altezza del simbolo (barcode) o lato (QR). */
  size?: number;
  showNumber?: boolean;
}

const LINEAR_QUIET = 10;
const QR_QUIET = 4;

/** Path SVG unico: una colonna per ogni sequenza di moduli scuri. */
function linearPath(modules: readonly boolean[]): string {
  let d = '';
  let i = 0;
  while (i < modules.length) {
    if (!modules[i]) {
      i++;
      continue;
    }
    let j = i;
    while (j < modules.length && modules[j]) j++;
    d += `M${i + LINEAR_QUIET} 0h${j - i}v1h-${j - i}z`;
    i = j;
  }
  return d;
}

function matrixPath(size: number, modules: readonly boolean[]): string {
  let d = '';
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (modules[y * size + x]) d += `M${x + QR_QUIET} ${y + QR_QUIET}h1v1h-1z`;
    }
  }
  return d;
}

/** Codice da mostrare in cassa, nero su bianco. */
export function CodeView({ number, format, size = 120, showNumber = true }: CodeViewProps) {
  const code = useMemo(() => buildCode(number, format), [number, format]);
  const label = `${formatLabel(format)} della carta, numero ${number}`;

  if (code.kind === 'invalid') {
    return (
      <View style={[styles.invalid, { height: size }]}>
        <Text style={styles.invalidText}>Codice non disponibile</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Ruolo ed etichetta sulla View: sul web react-native-svg li passerebbe al DOM così come sono. */}
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={label}
        testID={code.kind === 'linear' ? 'code-linear' : 'code-qr'}
        style={code.kind === 'linear' ? styles.linear : null}
      >
        {code.kind === 'linear' ? (
          <Svg
            width="100%"
            height={size}
            viewBox={`0 0 ${code.modules.length + LINEAR_QUIET * 2} 1`}
            preserveAspectRatio="none"
          >
            <Path d={linearPath(code.modules)} fill={COLORS.codeInk} />
          </Svg>
        ) : (
          <Svg
            width={size}
            height={size}
            viewBox={`0 0 ${code.matrix.size + QR_QUIET * 2} ${code.matrix.size + QR_QUIET * 2}`}
          >
            <Path d={matrixPath(code.matrix.size, code.matrix.modules)} fill={COLORS.codeInk} />
          </Svg>
        )}
      </View>
      {showNumber ? (
        <Text style={styles.number} selectable>
          {formatCardNumber(number)}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', alignItems: 'center', gap: SPACING.lg },
  linear: { width: '100%' },
  number: {
    ...TYPOGRAPHY.code,
    color: COLORS.codeInk,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  invalid: { alignItems: 'center', justifyContent: 'center' },
  invalidText: { ...TYPOGRAPHY.caption, color: COLORS.textSecondary },
});
