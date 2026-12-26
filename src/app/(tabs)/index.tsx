import { Text } from "@/components";
import SkiMap from "@/components/SkiMap";
import { SLOPES_LEVELS } from "@/constants/slopes";
import { useRecording } from "@/hooks/useRecording";
import { useStats } from "@/hooks/useStats";
import { useAppTheme } from "@/themes/ThemeContext";
import { withAlpha } from "@/utils/colors";
import { formatSpeed } from "@/utils/format";
import { formatTime } from "@/utils/time";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { StyleSheet, View } from "react-native";
export default function Index() {
    const { colors } = useAppTheme();
    const { status } = useRecording();
    const stats = useStats();
    const totalTime =
        (stats?.skiTime ?? 0) + (stats?.liftTime ?? 0) + (stats?.stopTime ?? 0);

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
                    <Text>Statut : {status}</Text>
                    {stats ? (
                        <>
                            <View>
                                <View
                                    style={{
                                        flexDirection: "row",
                                        justifyContent: "space-between",
                                        gap: 4,
                                    }}
                                >
                                    <View
                                        style={{
                                            backgroundColor: colors.brand.vivid,
                                            borderBottomLeftRadius: 28,
                                            borderBottomRightRadius: 8,
                                            borderTopLeftRadius: 28,
                                            borderTopRightRadius: 8,
                                            overflow: "hidden",
                                            flex: 1,
                                            paddingLeft: 24,
                                            padding: 10,
                                            // padding: 26,
                                        }}
                                    >
                                        <Text color={colors.text.onBrand}>
                                            Vitesse max
                                        </Text>
                                        <View
                                            style={{
                                                flexDirection: "row",
                                                alignItems: "baseline",
                                            }}
                                        >
                                            <Text
                                                size={58}
                                                weight="bold"
                                                color={colors.text.onBrand}
                                            >
                                                {formatSpeed(stats.maxSpeed)}
                                            </Text>
                                            <Text
                                                preset="metric.xs"
                                                color={colors.text.onBrand}
                                                style={{ marginLeft: 10 }}
                                            >
                                                km/h
                                            </Text>
                                        </View>
                                    </View>
                                    <View
                                        style={{
                                            justifyContent: "center",
                                            alignItems: "center",
                                            backgroundColor: colors.brand.soft,
                                            aspectRatio: 1,
                                            borderBottomLeftRadius: 8,
                                            borderBottomRightRadius: 28,
                                            borderTopLeftRadius: 8,
                                            borderTopRightRadius: 28,
                                        }}
                                    >
                                        <Text>Actuelle</Text>
                                        <Text size={36}>
                                            {formatSpeed(stats.currentSpeed)}
                                        </Text>
                                        <Text>km/h</Text>
                                    </View>
                                </View>
                                <View>
                                    <View
                                        style={{
                                            flexDirection: "row",
                                            alignItems: "center",
                                            gap: 4,
                                        }}
                                    >
                                        <View
                                            style={{
                                                backgroundColor:
                                                    stats.currentKind === "piste"
                                                        ? SLOPES_LEVELS[
                                                              stats.currentDifficulty
                                                          ].color
                                                        : colors.text.secondary,
                                                width: 14,
                                                height: 34,
                                                borderRadius: 7,
                                            }}
                                        />

                                        <View>
                                            <Text>
                                                {stats.currentKind === "lift"
                                                    ? "Remontée : "
                                                    : ""}
                                                {stats.currentKind === "piste"
                                                    ? "Piste : "
                                                    : ""}
                                                {stats.current}
                                            </Text>
                                        </View>
                                    </View>
                                </View>

                                <View style={{ flexDirection: "row", gap: 8 }}>
                                    {[
                                        {
                                            value: `${(stats.skiDistance / 1000).toFixed(2).replace(".", ",")} km`,
                                            label: "skiés",
                                        },
                                        {
                                            value: stats.runs.length,
                                            label: `descente${stats.runs.length > 1 ? "s" : ""}`,
                                        },
                                        {
                                            value: formatTime(totalTime),
                                            label: "durée",
                                        },
                                    ].map((item, index) => (
                                        <View
                                            key={index}
                                            style={{
                                                backgroundColor: withAlpha(
                                                    colors.brand.soft,
                                                    0.5
                                                ),
                                                flex: 1,
                                                minWidth: 0,
                                                padding: 12,
                                                borderRadius: 16,
                                            }}
                                        >
                                            <Text preset="control.lg">
                                                {item.value}
                                            </Text>
                                            <Text
                                                preset="badge.md"
                                                color={withAlpha(
                                                    colors.text.primary,
                                                    0.75
                                                )}
                                            >
                                                {item.label}
                                            </Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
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

