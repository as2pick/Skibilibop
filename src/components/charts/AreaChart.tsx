import { useState } from "react";
import { View } from "react-native";
import Svg, { Line, Path } from "react-native-svg";

import { Text } from "@/components";
import { useAppTheme } from "@/themes/ThemeContext";
import { withAlpha } from "@/utils/colors";

type Props = {
    values: number[];
    unit: string;
    color: string;
    from: string;
    to: string;
    zero?: boolean; // l'axe commence à 0
};

const HEIGHT = 140;
const PAD = 4;

export default function AreaChart({ values, unit, color, from, to, zero }: Props) {
    const { colors } = useAppTheme();
    const [width, setWidth] = useState(0);

    if (values.length < 2) return <Text>Pas assez de données</Text>;

    const max = Math.max(...values);
    const min = zero ? 0 : Math.min(...values);
    const x = (i: number) => (i / (values.length - 1)) * width;
    const y = (v: number) =>
        PAD + (1 - (v - min) / (max - min || 1)) * (HEIGHT - 2 * PAD);

    const line = values.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");

    return (
        <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
            <Text preset="meta.md" color={colors.text.secondary}>
                {Math.round(max)} {unit}
            </Text>

            <Svg width={width} height={HEIGHT}>
                {[PAD, HEIGHT / 2, HEIGHT - PAD].map((gy) => (
                    <Line
                        key={gy}
                        x1={0}
                        x2={width}
                        y1={gy}
                        y2={gy}
                        stroke={withAlpha(colors.text.primary, 0.12)}
                    />
                ))}
                <Path
                    d={`${line} L${width},${HEIGHT} L0,${HEIGHT} Z`}
                    fill={color}
                    fillOpacity={0.18}
                />
                <Path
                    d={line}
                    fill="none"
                    stroke={color}
                    strokeWidth={2.5}
                    strokeLinejoin="round"
                />
            </Svg>

            <Text preset="meta.md" color={colors.text.secondary}>
                {Math.round(min)} {unit}
            </Text>

            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text preset="meta.md">{from}</Text>
                <Text preset="meta.md">{to}</Text>
            </View>
        </View>
    );
}

