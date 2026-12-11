import * as Brightness from 'expo-brightness';

/** Luminosità dello schermo per l'app corrente (0–1). Su iOS e Android non serve un permesso. */
export const brightness = {
  isAvailable: () => Brightness.isAvailableAsync(),
  get: () => Brightness.getBrightnessAsync(),
  set: (value: number) => Brightness.setBrightnessAsync(value),
};
