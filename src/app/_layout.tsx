import { SettingsProvider } from "@/contexts/SettingsContext";
import "@/tasks/tracking";
import { ThemeProvider, useAppTheme } from "@/themes/ThemeContext";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
function AppNavigation() {
  const { colors, resolvedMode } = useAppTheme();
  const statusBarStyle = resolvedMode === "dark" ? "light" : "dark";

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
