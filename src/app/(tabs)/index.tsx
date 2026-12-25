import { Text } from "@/components";
import SkiMap from "@/components/SkiMap";
import { useStats } from "@/hooks/useStats";
import { useAppTheme } from "@/themes/ThemeContext";
import { withAlpha } from "@/utils/colors";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { StyleSheet, View } from "react-native";

export default function Index() {
    const { colors } = useAppTheme();
    const stats = useStats();

    return (
        <View style={s.screen}>
            <SkiMap />
            <BottomSheet
                snapPoints={["30%", "60%"]}
                index={0}
                enableDynamicSizing={false}
                backgroundStyle={{
                    backgroundColor: colors.surface.default,
                    borderRadius: 28,
                }}
                handleIndicatorStyle={{
                    backgroundColor: withAlpha(colors.text.primary, 0.35),
                }}
            >
                <BottomSheetView style={s.content}>
                    {stats ? (
                        <>
                            <Text>
                                Max Speed : {(stats.maxSpeed * 3.6).toFixed(1)} km/h
                            </Text>
                            <Text>
                                Actuelle : {(stats.currentSpeed * 3.6).toFixed(1)}{" "}
                                km/h
                            </Text>
                            <Text>
                                Distance : {(stats.totalDistance / 1000).toFixed(2)}{" "}
                                km
                            </Text>
                        </>
                    ) : (
                        <Text>En attente de données…</Text>
                    )}
                </BottomSheetView>
            </BottomSheet>
        </View>
    );
}

const s = StyleSheet.create({
    screen: { flex: 1 },
    content: { paddingHorizontal: 24, gap: 8 },
});

