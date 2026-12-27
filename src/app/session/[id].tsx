import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { ReactNode, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Text } from "@/components";
import AreaChart from "@/components/charts/AreaChart";
import RecentRuns from "@/components/stats/RecentRuns";
import TraceMap from "@/components/TraceMap";
import type { Point } from "@/db";
import { getSessionStats } from "@/stats/sessionStats";
import { useAppTheme } from "@/themes/ThemeContext";
import { withAlpha } from "@/utils/colors";
import { formatKm, formatSpeed } from "@/utils/format";

type Data = Awaited<ReturnType<typeof getSessionStats>>;

const duration = (s: number) => {
    const m = Math.round(s / 60);
    return m >= 60
        ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`
        : `${m} min`;
};

const hour = (t: number) =>
    new Date(t).toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
    });

function toSeries(points: Point[]) {
    const good = points.filter((p) => p.accuracy !== null && p.accuracy <= 25);
    if (good.length < 3) return { altitude: [], speed: [] };

    const start = good[0].t;
    const span = good[good.length - 1].t - start || 1;
    const alt: number[][] = Array.from({ length: 120 }, () => []);
    const speed: number[] = Array(120).fill(-1);

    good.forEach((p, i) => {
        const b = Math.min(119, Math.floor(((p.t - start) / span) * 120));
        if (p.alt !== null) alt[b].push(p.alt);

        const v = [good[i - 1] ?? p, p, good[i + 1] ?? p]
            .map((q) => Math.max(0, q.speed ?? 0))
            .sort((a, b) => a - b)[1];
        speed[b] = Math.max(speed[b], v * 3.6);
    });

    return {
        altitude: alt
            .filter((a) => a.length)
            .map((a) => a.reduce((s, v) => s + v, 0) / a.length),
        speed: speed.filter((v) => v >= 0),
    };
}

function Card({ title, children }: { title?: string; children: ReactNode }) {
    const { colors } = useAppTheme();
    return (
        <View
            style={{
                backgroundColor: colors.surface.default,
                borderRadius: 24,
                padding: 16,
                gap: 12,
            }}
        >
            {title && <Text preset="cardTitle.md">{title}</Text>}
            {children}
        </View>
    );
}

export default function SessionDetails() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { colors } = useAppTheme();

    const [data, setData] = useState<Data | null>(null);
    const [error, setError] = useState("");
    const [mapTouched, setMapTouched] = useState(false);

    useEffect(() => {
        getSessionStats(Number(id))
            .then(setData)
            .catch((e) => setError(e.message));
    }, [id]);

    const back = (
        <Pressable
            onPress={() => router.back()}
            style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: colors.surface.default,
            }}
        >
            <ArrowLeft size={24} color={colors.text.primary} />
        </Pressable>
    );

    if (!data) {
        return (
            <SafeAreaView style={{ flex: 1, padding: 16, gap: 24 }}>
                {back}
                {error ? (
                    <Text align="center">{error}</Text>
                ) : (
                    <ActivityIndicator size="large" color={colors.brand.primary} />
                )}
            </SafeAreaView>
        );
    }

    const { stats, session, points } = data;
    const series = toSeries(points);
    const from = hour(session.started_at);
    const to = session.ended_at ? hour(session.ended_at) : "En cours";

    const tiles = [
        { label: "Distance skiée", value: formatKm(stats.skiDistance) },
        { label: "Descentes", value: String(stats.runs.length) },
        {
            label: "Vitesse moyenne",
            value: `${formatSpeed(stats.averageSkiSpeed)} km/h`,
        },
        { label: "Remontées", value: String(stats.lifts.length) },
    ];

    const times = [
        { label: "Ski", seconds: stats.skiTime, color: colors.brand.primary },
        { label: "Remontées", seconds: stats.liftTime, color: colors.brand.vivid },
        {
            label: "Arrêts",
            seconds: stats.stopTime,
            color: withAlpha(colors.text.primary, 0.25),
        },
    ];

    const lifts = new Map<string, number>();
    stats.lifts.forEach((name) => lifts.set(name, (lifts.get(name) ?? 0) + 1));

    return (
        <SafeAreaView
            style={{ flex: 1, backgroundColor: colors.background.app }}
            edges={["top"]}
        >
            <ScrollView
                contentContainerStyle={{ padding: 16, paddingBottom: 48, gap: 12 }}
                scrollEnabled={!mapTouched}
            >
                <View
                    style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
                >
                    {back}
                    <View style={{ flex: 1 }}>
                        <Text size={22} weight="bold">
                            {new Date(session.started_at).toLocaleDateString(
                                "fr-FR",
                                { weekday: "long", day: "numeric", month: "long" }
                            )}
                        </Text>
                        <Text color={colors.text.secondary}>
                            {from} → {to} · {duration(stats.duration)}
                        </Text>
                    </View>
                </View>

                <View
                    style={{
                        backgroundColor: colors.brand.primary,
                        borderRadius: 32,
                        padding: 24,
                    }}
                >
                    <Text color={colors.text.onBrand}>Vitesse maximale</Text>
                    <View
                        style={{
                            flexDirection: "row",
                            alignItems: "baseline",
                            gap: 14,
                        }}
                    >
                        <Text size={56} weight="bold" color={colors.text.onBrand}>
                            {formatSpeed(stats.maxSpeed)}
                        </Text>
                        <Text preset="metric.md" color={colors.text.onBrand}>
                            km/h
                        </Text>
                    </View>
                    <Text color={colors.text.onBrand}>
                        {stats.maxSpeedSlope
                            ? `Sur la piste : ${stats.maxSpeedSlope}`
                            : ""}
                    </Text>
                </View>

                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                    {tiles.map((tile) => (
                        <View
                            key={tile.label}
                            style={{
                                flexBasis: "45%",
                                flexGrow: 1,
                                backgroundColor: colors.brand.soft,
                                borderRadius: 20,
                                padding: 16,
                            }}
                        >
                            <Text size={22} weight="bold">
                                {tile.value}
                            </Text>
                            <Text preset="meta.md">{tile.label}</Text>
                        </View>
                    ))}
                </View>

                <TraceMap points={points} onTouch={setMapTouched} />

                <Card title="Altitude">
                    <AreaChart
                        values={series.altitude}
                        unit="m"
                        color={colors.brand.primary}
                        from={from}
                        to={to}
                    />
                </Card>

                <Card title="Vitesse">
                    <AreaChart
                        values={series.speed}
                        unit="km/h"
                        color={colors.brand.vivid}
                        from={from}
                        to={to}
                        zero
                    />
                </Card>

                <Card title="Répartition du temps">
                    <View
                        style={{
                            flexDirection: "row",
                            height: 16,
                            borderRadius: 8,
                            overflow: "hidden",
                            gap: 2,
                        }}
                    >
                        {times.map((t) => (
                            <View
                                key={t.label}
                                style={{ flex: t.seconds, backgroundColor: t.color }}
                            />
                        ))}
                    </View>
                    {times.map((t) => (
                        <View
                            key={t.label}
                            style={{
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 8,
                            }}
                        >
                            <View
                                style={{
                                    width: 12,
                                    height: 12,
                                    borderRadius: 6,
                                    backgroundColor: t.color,
                                }}
                            />
                            <Text style={{ flex: 1 }}>{t.label}</Text>
                            <Text weight="bold">{duration(t.seconds)}</Text>
                        </View>
                    ))}
                </Card>

                <RecentRuns
                    runs={stats.runs}
                    limit={stats.runs.length}
                    title="Toutes les descentes"
                />

                {lifts.size > 0 && (
                    <Card title="Remontées empruntées">
                        {[...lifts].map(([name, count]) => (
                            <View
                                key={name}
                                style={{ flexDirection: "row", gap: 12 }}
                            >
                                <Text style={{ flex: 1 }}>{name}</Text>
                                <Text weight="bold">× {count}</Text>
                            </View>
                        ))}
                    </Card>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

