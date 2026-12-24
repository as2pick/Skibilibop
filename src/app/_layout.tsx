import * as Updates from "expo-updates";
import { useEffect } from "react";
import { Alert } from "react-native";

import { SettingsProvider } from "@/contexts/SettingsContext";
import "@/tasks/tracking";
import { ThemeProvider, useAppTheme } from "@/themes/ThemeContext";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

function AppNavigation() {
  const { colors, resolvedMode } = useAppTheme();
  const statusBarStyle = resolvedMode === "dark" ? "light" : "dark";

  useEffect(() => {
    async function checkForUpdates() {
      if (__DEV__ || !Updates.isEnabled) return;

      try {
        const update = await Updates.checkForUpdateAsync();

        if (update.isAvailable) {
          await Updates.fetchUpdateAsync();

          Alert.alert(
            "Nouvelle mise à jour disponible 🚀",
            "Une nouvelle version de l'application est prête. Voulez-vous redémarrer pour en profiter ?",
            [
              {
                text: "Plus tard",
                style: "cancel",
              },
              {
                text: "Mettre à jour",
                onPress: async () => {
                  await Updates.reloadAsync();
                },
              },
            ],
          );
        }
      } catch (error) {
        console.log("Erreur lors de la vérification des mises à jour :", error);
      }
    }

    checkForUpdates();
  }, []);

  return (
    <>
      <StatusBar style={statusBarStyle} />

      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: colors.background.app,
          },
        }}
      >
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SettingsProvider>
      <ThemeProvider>
        <SafeAreaProvider>
          <AppNavigation />
        </SafeAreaProvider>
      </ThemeProvider>
    </SettingsProvider>
  );
}
