import { SettingsProvider } from "@/contexts/SettingsContext";
import "@/tasks/tracking";
import { ThemeProvider, useAppTheme } from "@/themes/ThemeContext";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

function AppNavigation() {
  const { mode, colors } = useAppTheme();
  return (
    <>
      <StatusBar style={mode === "dark" ? "dark" : "light"} />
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
