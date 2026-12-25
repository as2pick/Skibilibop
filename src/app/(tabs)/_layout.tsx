import { TabButton } from "@/components/tab-button";
import { useAppTheme } from "@/themes/ThemeContext";
import { TabList, Tabs, TabSlot, TabTrigger } from "expo-router/ui";
import { StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Layout() {
    const { bottom } = useSafeAreaInsets();
    const { colors } = useAppTheme();
    return (
        <Tabs>
            <TabSlot />
            <TabList
                style={[
                    styles.bar,
                    {
                        paddingBottom: bottom + 8,
                        backgroundColor: colors.surface.default,
                    },
                ]}
            >
                <TabTrigger name="index" href="/" asChild>
                    <TabButton
                        label="Enregistrer"
                        icon={{
                            ios: "location.circle",
                            android: "my_location",
                            web: "my_location",
                        }}
                    />
                </TabTrigger>
                <TabTrigger name="historique" href="/historique" asChild>
                    <TabButton
                        label="Historique"
                        icon={{
                            ios: "clock.arrow.circlepath",
                            android: "history",
                            web: "history",
                        }}
                    />
                </TabTrigger>
                <TabTrigger name="reglages" href="/reglages" asChild>
                    <TabButton
                        label="Réglages"
                        icon={{
                            ios: "slider.horizontal.3",
                            android: "tune",
                            web: "tune",
                        }}
                    />
                </TabTrigger>
            </TabList>
        </Tabs>
    );
}

const styles = StyleSheet.create({
    bar: { paddingTop: 8 },
});
