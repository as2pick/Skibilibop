import { Text } from "@/components";
import Section from "@/components/common/Section";
import SwipeToDelete from "@/components/history/SwipeToDelete";
import { deleteSession, getAllSessions } from "@/db";
import { useSessionDistances } from "@/hooks/useSessionDistances";
import { useAppTheme } from "@/themes/ThemeContext";
import { formatKm } from "@/utils/format";
import { router, useFocusEffect } from "expo-router";
import { ChevronRight, Mountain } from "lucide-react-native";
import { useCallback, useRef, useState } from "react";
import { Alert, SectionList, View } from "react-native";
import { SwipeableMethods } from "react-native-gesture-handler/ReanimatedSwipeable";
import { SafeAreaView } from "react-native-safe-area-context";

type Session = {
    id: number;
    started_at: number;
    ended_at: number | null;
};

const fr = (timestamp: number, options: Intl.DateTimeFormatOptions) =>
    new Date(timestamp).toLocaleDateString("fr-FR", options);

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const formatHour = (timestamp: number) =>
    new Date(timestamp).toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
    });

const formatDuration = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const hours = Math.floor(minutes / 60);
    return hours > 0
        ? `${hours} h ${String(minutes % 60).padStart(2, "0")}`
        : `${minutes} min`;
};

function groupByMonth(sessions: Session[]) {
    const groups: { title: string; data: Session[] }[] = [];

    for (const session of sessions) {
        const title = capitalize(
            fr(session.started_at, { month: "long", year: "numeric" })
        );
        const current = groups[groups.length - 1];

        if (current?.title === title) current.data.push(session);
        else groups.push({ title, data: [session] });
    }
    return groups;
}

export default function Historique() {
    const [sessions, setSessions] = useState<Session[]>([]);
    const { colors } = useAppTheme();
    const distances = useSessionDistances(sessions);
    const openRow = useRef<SwipeableMethods>(null);

    const sumKm = (list: Session[]) =>
        list.reduce((sum, s) => sum + (distances[s.id] ?? 0), 0);

    useFocusEffect(
        useCallback(() => {
            setSessions(getAllSessions());
        }, [])
    );

    const confirmDelete = (id: number, close: () => void) =>
        Alert.alert(
            "Supprimer cette sortie ?",
            "Elle sera définitivement effacée.",
            [
                { text: "Annuler", style: "cancel", onPress: close },
                {
                    text: "Supprimer",
                    style: "destructive",
                    onPress: () => {
                        deleteSession(id);
                        setSessions(getAllSessions());
                    },
                },
            ],
            { onDismiss: close }
        );

    const totalTime = sessions.reduce(
        (sum, s) => sum + (s.ended_at ? s.ended_at - s.started_at : 0),
        0
    );

    const summary = sessions.length > 0 && (
        <View
            style={{
                flexDirection: "row",
                backgroundColor: colors.brand.primary,
                borderRadius: 28,
                padding: 20,
                marginTop: 16,
            }}
        >
            {[
                {
                    value: String(sessions.length),
                    label: sessions.length > 1 ? "sorties" : "sortie",
                },
                {
                    value: formatKm(sumKm(sessions)),
                    label: "skiés",
                },
                { value: formatDuration(totalTime), label: "au total" },
            ].map((item) => (
                <View
                    key={item.label}
                    style={{
                        flex: 1,
                    }}
                >
                    <View style={{ alignItems: "center" }}>
                        <Text size={22} weight="bold" color={colors.text.onBrand}>
                            {item.value}
                        </Text>
                        <Text color={colors.text.onBrand}>{item.label}</Text>
                    </View>
                </View>
            ))}
        </View>
    );

    return (
        <SafeAreaView
            style={{ flex: 1, backgroundColor: colors.background.app }}
            edges={["top"]}
        >
            <SectionList
                sections={groupByMonth(sessions)}
                keyExtractor={(item) => String(item.id)}
                stickySectionHeadersEnabled={false}
                contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
                ItemSeparatorComponent={() => <View style={{ height: 4 }} />}
                ListHeaderComponent={
                    <View>
                        <Text size={32} weight="bold">
                            Historique
                        </Text>
                        {summary}
                    </View>
                }
                renderSectionHeader={({ section }) => (
                    <View
                        style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            marginTop: 24,
                            marginBottom: 8,
                            marginHorizontal: 8,
                        }}
                    >
                        <Text preset="cardTitle.md" color={colors.text.secondary}>
                            {section.title}
                        </Text>
                        <Text preset="cardTitle.md" color={colors.text.secondary}>
                            {formatKm(sumKm(section.data))}
                        </Text>
                    </View>
                )}
                renderItem={({ item, index, section }) => {
                    const ongoing = item.ended_at === null;
                    const day = capitalize(fr(item.started_at, { weekday: "long" }));
                    const duration = ongoing
                        ? "en cours"
                        : formatDuration(item.ended_at! - item.started_at);
                    const hours = ongoing
                        ? `Depuis ${formatHour(item.started_at)}`
                        : `${formatHour(item.started_at)} → ${formatHour(item.ended_at!)}`;

                    return (
                        <SwipeToDelete
                            key={item.id}
                            enabled={!ongoing}
                            openRow={openRow}
                            onDelete={(close) => confirmDelete(item.id, close)}
                        >
                            <Section
                                index={index}
                                totalLength={section.data.length}
                                radiusExt={24}
                                radiusInt={6}
                                height={76}
                                backgroundColor={colors.surface.default}
                                textColor={colors.text.primary}
                                label={day}
                                subtitle={ongoing ? hours : `${hours} · ${duration}`}
                                onPress={() => router.push(`/session/${item.id}`)}
                                icon={
                                    <View
                                        style={{
                                            width: 52,
                                            height: 52,
                                            borderRadius: 16,
                                            alignItems: "center",
                                            justifyContent: "center",
                                            backgroundColor: colors.brand.soft,
                                        }}
                                    >
                                        <Text size={20} weight="bold">
                                            {new Date(item.started_at).getDate()}
                                        </Text>
                                        <Text
                                            size={11}
                                            color={colors.text.secondary}
                                        >
                                            {fr(item.started_at, { month: "short" })}
                                        </Text>
                                    </View>
                                }
                            >
                                <Text weight="bold">
                                    {ongoing
                                        ? "En cours"
                                        : distances[item.id] !== undefined
                                          ? formatKm(distances[item.id])
                                          : "— km"}
                                </Text>
                                <ChevronRight
                                    size={22}
                                    color={colors.text.primary}
                                />
                            </Section>
                        </SwipeToDelete>
                    );
                }}
                ListEmptyComponent={
                    <View style={{ alignItems: "center", marginTop: 80, gap: 12 }}>
                        <Mountain size={56} color={colors.text.secondary} />
                        <Text preset="cardTitle.md">Aucune sortie</Text>
                        <Text align="center" color={colors.text.secondary}>
                            Vos journées de ski apparaîtront ici.
                        </Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
}

