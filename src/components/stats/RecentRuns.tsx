import { ChevronDown, ChevronUp } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";

import Text from "@/components/ui/Text";
import type { Run } from "@/stats/compute";
import { useAppTheme } from "@/themes/ThemeContext";
import { withAlpha } from "@/utils/colors";
import Section from "../common/Section";

const RADIUS_EXT = 24;
const RADIUS_INT = 8;

type Props = {
    runs: Run[];
    limit?: number;
    title?: string;
};

export default function RecentRuns({
    runs,
    limit = 3,
    title = "Dernières descentes",
}: Props) {
    const { colors } = useAppTheme();
    const [openRun, setOpenRun] = useState<number | null>(null);

    if (!runs.length) return null;

    const recent = runs
        .map((run, i) => ({ ...run, number: i + 1 }))
        .slice(-limit)
        .reverse();

    return (
        <View style={{ gap: 4 }}>
            <Text preset="cardTitle.md" style={{ marginBottom: 6 }}>
                {title}
            </Text>

            {recent.map((run, i) => {
                const open = openRun === run.number;
                const top = i === 0 ? RADIUS_EXT : RADIUS_INT;
                const bottom = i === recent.length - 1 ? RADIUS_EXT : RADIUS_INT;
                const Chevron = open ? ChevronUp : ChevronDown;
                const km = (run.distance / 1000).toFixed(1).replace(".", ",");
                const minutes = Math.max(1, Math.round(run.duration / 60));

                return (
                    <View
                        key={run.number}
                        style={{
                            overflow: "hidden",
                            backgroundColor: withAlpha(colors.brand.primary, 0.08),
                            borderTopLeftRadius: top,
                            borderTopRightRadius: top,
                            borderBottomLeftRadius: bottom,
                            borderBottomRightRadius: bottom,
                        }}
                    >
                        <Section
                            backgroundColor="transparent"
                            textColor={colors.text.primary}
                            radiusExt={0}
                            radiusInt={0}
                            height={64}
                            label={run.pistes.join(" → ") || "Hors piste"}
                            subtitle={`${km} km · ${minutes} min`}
                            onPress={() => setOpenRun(open ? null : run.number)}
                            icon={
                                <View
                                    style={{
                                        width: 32,
                                        height: 32,
                                        borderRadius: 16,
                                        alignItems: "center",
                                        justifyContent: "center",
                                        backgroundColor: colors.brand.primary,
                                    }}
                                >
                                    <Text
                                        weight="bold"
                                        size={15}
                                        color={colors.text.onBrand}
                                    >
                                        {run.number}
                                    </Text>
                                </View>
                            }
                        >
                            <Text weight="bold" size={22}>
                                {Math.round(run.maxSpeed * 3.6)}
                            </Text>
                            <Text preset="meta.md">km/h</Text>
                            <Chevron size={22} color={colors.text.primary} />
                        </Section>

                        {open && (
                            <View
                                style={{
                                    paddingHorizontal: 14,
                                    paddingBottom: 14,
                                    gap: 8,
                                }}
                            >
                                <Text preset="meta.md" color={colors.text.secondary}>
                                    Pistes suivies
                                </Text>

                                {run.pistes.length === 0 && (
                                    <Text>Aucune piste identifiée</Text>
                                )}

                                {run.pistes.map((piste) => (
                                    <Text key={piste}>• {piste}</Text>
                                ))}
                            </View>
                        )}
                    </View>
                );
            })}
        </View>
    );
}

