import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useCardsStore } from '@/features/cards/store/useCardsStore';
import { useStorageStatus } from '@/features/cards/store/useStorageStatus';
import { useCloudSync } from '@/features/sync/hooks/useCloudSync';
import { useStoreHydrated } from '@/hooks/useStoreHydrated';
import { COLORS } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  const hydrated = useStoreHydrated(useCardsStore.persist);
  const storageFailed = useStorageStatus((s) => s.status === 'failed');
  // Se il font non si carica si prosegue con quello di sistema.
  const ready = (fontsLoaded || fontError !== null) && (hydrated || storageFailed);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);

  // Sync cloud solo dopo aver letto i dati locali: un'unione non svuota mai il cloud.
  useCloudSync(hydrated);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORS.background } }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="brand/[brandId]" />
        <Stack.Screen
          name="card/[cardId]"
          options={{
            presentation: 'fullScreenModal',
            animation: 'fade',
            contentStyle: { backgroundColor: COLORS.dark },
          }}
        />
        <Stack.Screen name="add" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="edit/[cardId]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="settings" />
      </Stack>
    </SafeAreaProvider>
  );
}
