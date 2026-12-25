import { SettingsProvider } from "@/contexts/SettingsContext";
import "@/tasks/tracking";
import { ThemeProvider, useAppTheme } from "@/themes/ThemeContext";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as Updates from "expo-updates";
import { useEffect } from "react";
import { Alert } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

if (__DEV__) {
    const warn = console.warn;
    console.warn = (...args) => {
        if (String(args[0]).includes("Dependencies should only be used on the web"))
            return;
        warn(...args);
    };
}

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
                        ]
                    );
                }
            } catch (error) {
                console.log(
                    "Erreur lors de la vérification des mises à jour :",
                    error
                );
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
                <Stack.Screen name="session/[id]" />
            </Stack>
        </>
    );
}

export default function RootLayout() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <SettingsProvider>
                <ThemeProvider>
                    <SafeAreaProvider>
                        <AppNavigation />
                    </SafeAreaProvider>
                </ThemeProvider>
            </SettingsProvider>
        </GestureHandlerRootView>
    );
}

