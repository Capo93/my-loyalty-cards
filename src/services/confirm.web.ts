import type { ConfirmOptions } from './confirm';

/** Su react-native-web Alert.alert non mostra nulla: si usa il confirm del browser. */
export function confirm({ title, message }: ConfirmOptions): Promise<boolean> {
  return Promise.resolve(window.confirm(`${title}\n\n${message}`));
}
