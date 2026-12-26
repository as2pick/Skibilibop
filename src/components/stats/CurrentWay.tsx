import { View } from "react-native";

import Text from "@/components/ui/Text";
import { SLOPES_LEVELS } from "@/constants/slopes";
import { LiveStats } from "@/hooks/useStats";
import { useAppTheme } from "@/themes/ThemeContext";
import { withAlpha } from "@/utils/colors";

const LIFT_LABELS: Record<string, string> = {
    chair_lift: "Télésiège",
    gondola: "Télécabine",
    cable_car: "Téléphérique",
    mixed_lift: "Télémix",
    drag_lift: "Téléski",
    "t-bar": "Téléski",
    "j-bar": "Téléski",
    platter: "Téléski",
    rope_tow: "Fil neige",
    magic_carpet: "Tapis",
};

const formatDistance = (m: number) =>
    m >= 1000
        ? `${(m / 1000).toFixed(1).replace(".", ",")} km`
        : `${Math.round(m / 10) * 10} m`;

export default function CurrentWay({ stats }: { stats: LiveStats }) {
    const { colors } = useAppTheme();
    const { currentKind, currentDifficulty, altitude } = stats;

    const details: string[] = [];

    if (currentKind === "lift") {
        details.push(LIFT_LABELS[stats.liftType ?? ""] ?? "Remontée");
        if (stats.liftRemaining !== null)
            details.push(`${formatDistance(stats.liftRemaining)} restants`);
    } else {
        if (currentKind === "piste")
            details.push(
                currentDifficulty === "inconnue"
                    ? "Piste"
                    : `Piste ${currentDifficulty}`
            );
        if (altitude !== null) details.push(`${Math.round(altitude)} m`);
    }

    return (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View
                style={{
                    width: 14,
                    height: 40,
                    borderRadius: 7,
                    // contour : la barre noire reste visible en thème sombre
                    borderWidth: 1,
                    borderColor: withAlpha(colors.text.primary, 0.3),
                    backgroundColor:
                        currentKind === "piste"
                            ? SLOPES_LEVELS[currentDifficulty].color
                            : colors.text.secondary,
                }}
            />
            <View style={{ flex: 1 }}>
                <Text preset="cardTitle.md" oneLine>
                    {stats.hasMap ? stats.current : "Pistes indisponibles"}{" "}
                </Text>
                <Text preset="meta.md" color={colors.text.secondary}>
                    {details.join(" · ")}
                </Text>
            </View>
        </View>
    );
}
