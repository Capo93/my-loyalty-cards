import { useState } from 'react';
import { StyleSheet, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';

import { COLORS, SIZES } from '@/theme';

interface SliderProps {
  /** 0–1 */
  value: number;
  onChange: (value: number) => void;
  accessibilityLabel: string;
  disabled?: boolean;
  step?: number;
}

const THUMB = 22;

/** Slider orizzontale minimale, accessibile come "adjustable" (VoiceOver: scorri su/giù). */
export function Slider({
  value,
  onChange,
  accessibilityLabel,
  disabled = false,
  step = 0.1,
}: SliderProps) {
  const [width, setWidth] = useState(0);
  const percent = Math.round(value * 100);

  const update = (e: GestureResponderEvent) => {
    if (disabled || width <= 0) return;
    onChange(Math.min(1, Math.max(0, e.nativeEvent.locationX / width)));
  };

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      accessibilityValue={{ min: 0, max: 100, now: percent, text: `${percent}%` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        if (disabled) return;
        const delta = e.nativeEvent.actionName === 'increment' ? step : -step;
        onChange(Math.min(1, Math.max(0, value + delta)));
      }}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      onStartShouldSetResponder={() => !disabled}
      onMoveShouldSetResponder={() => !disabled}
      onResponderGrant={update}
      onResponderMove={update}
      style={[styles.hitArea, disabled && styles.disabled]}
    >
      <View pointerEvents="none" style={styles.track}>
        <View style={[styles.fill, { width: `${percent}%` }]} />
      </View>
      <View
        pointerEvents="none"
        style={[styles.thumb, { left: Math.max(0, width * value - THUMB / 2) }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  hitArea: { flex: 1, height: SIZES.touch, justifyContent: 'center' },
  track: { height: 6, borderRadius: 3, backgroundColor: COLORS.inactiveDot, overflow: 'hidden' },
  fill: { height: 6, backgroundColor: COLORS.white },
  thumb: {
    position: 'absolute',
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: COLORS.white,
  },
  disabled: { opacity: 0.4 },
});
