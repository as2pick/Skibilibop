import { Stats } from "@/stats/compute";
import { useAppTheme } from "@/themes/ThemeContext";
import { formatSpeed } from "@/utils/format";
import { Star } from "lucide-react-native";
import { View } from "react-native";
import Text from "../ui/Text";

export default function Speeds({ stats }: { stats: Stats }) {
    const { colors } = useAppTheme();
    const { maxSpeed, currentSpeed } = stats;
    return (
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
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <Star
                        stroke={"transparent"}
                        fill={colors.text.onBrand}
                        size={14}
                    />
                    <Text color={colors.text.onBrand}>Vitesse max</Text>
                </View>
                <View
                    style={{
                        flexDirection: "row",
                        alignItems: "baseline",
                    }}
                >
                    <Text size={58} weight="bold" color={colors.text.onBrand}>
                        {formatSpeed(maxSpeed)}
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
                <Text size={36}>{formatSpeed(currentSpeed)}</Text>
                <Text>km/h</Text>
            </View>
        </View>
    );
}
