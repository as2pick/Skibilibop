import { Stats } from "@/stats/compute";
import { useAppTheme } from "@/themes/ThemeContext";
import { withAlpha } from "@/utils/colors";
import { formatKm } from "@/utils/format";
import { formatTime } from "@/utils/time";
import { View } from "react-native";
import Text from "../ui/Text";

export default function SkiStats({ stats }: { stats: Stats }) {
    const { colors } = useAppTheme();
    const { skiDistance, runs, duration } = stats;

    const items = [
        {
            key: "distance",
            value: formatKm(skiDistance),
            label: "skiés",
        },
        {
            key: "runs",
            value: runs.length,
            label: `descente${runs.length > 1 ? "s" : ""}`,
        },
        {
            key: "duration",
            value: formatTime(duration),
            label: "durée",
        },
    ];

    return (
        <View style={{ flexDirection: "row", gap: 6 }}>
            {items.map(({ key, value, label }, index) => {
                const isFirst = index === 0;
                const isLast = index === items.length - 1;

                return (
                    <View
                        key={key}
                        style={{
                            backgroundColor: withAlpha(colors.brand.soft, 0.5),
                            flex: 1,
                            minWidth: 0,
                            padding: 12,
                            borderTopLeftRadius: isFirst ? 24 : 8,
                            borderBottomLeftRadius: isFirst ? 24 : 8,
                            borderTopRightRadius: isLast ? 24 : 8,
                            borderBottomRightRadius: isLast ? 24 : 8,
                        }}
                    >
                        <Text preset="control.lg">{value}</Text>
                        <Text
                            preset="badge.md"
                            color={withAlpha(colors.text.primary, 0.75)}
                        >
                            {label}
                        </Text>
                    </View>
                );
            })}
        </View>
    );
}

