import { Text } from "@/components";
import { getAllSessions, getValue } from "@/db";
import { useAppTheme } from "@/themes/ThemeContext";
import dynamicBorderRadius from "@/utils/borderRadius";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Session = {
    id: number;
    started_at: number;
    ended_at: number | null;
};

const formatDate = (timestamp: number) =>
    new Date(timestamp).toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

const formatTime = (timestamp: number) =>
    new Date(timestamp).toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
    });

const formatDuration = (start: number, end: number | null) => {
    if (!end) return "En cours";

    const minutes = Math.floor((end - start) / 60000);
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return hours > 0
        ? `${hours} h ${remainingMinutes} min`
        : `${remainingMinutes} min`;
};

const RADIUS_INT = 6;
const RADIUS_EXT = 18;

export default function Historique() {
    const [sessions, setSessions] = useState<Session[]>([]);
    const { colors } = useAppTheme();
    const loadSessions = () => {
        setSessions(getAllSessions());
    };

    useFocusEffect(
        useCallback(() => {
            loadSessions();
        }, [])
    );

    const renderSession = ({ item, index }: { item: Session; index: number }) => {
        return (
            <View
                style={{
                    backgroundColor: colors.brand.soft,
                    padding: 16,
                    ...dynamicBorderRadius(
                        index,
                        sessions.length,
                        RADIUS_INT,
                        RADIUS_EXT
                    ),
                    marginBottom: 4,
                }}
            >
                <Text size={17} weight="bold">
                    Sortie du {formatDate(item.started_at)}
                </Text>

                <Text style={{ marginTop: 8 }}>
                    {formatTime(item.started_at)}
                    {" → "}
                    {item.ended_at ? formatTime(item.ended_at) : "En cours"}
                </Text>

                <Text style={{ marginTop: 6 }}>
                    Durée : {formatDuration(item.started_at, item.ended_at)}
                </Text>

                <Text style={{ marginTop: 4 }} size={12}>
                    Session #{item.id}
                </Text>
            </View>
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, padding: 16 }} edges={["top"]}>
            <Text style={{ fontSize: 26, fontWeight: "bold", marginBottom: 20 }}>
                Historique
            </Text>
            <Pressable onPress={() => console.log(getAllSessions())}>
                <Text>PRESS</Text>
            </Pressable>
            <Pressable onPress={() => console.log(JSON.parse(getValue("stats:1")))}>
                <Text>PRESS2</Text>
            </Pressable>
            <Text style={{ marginBottom: 16 }}>
                {sessions.length} sortie{sessions.length > 1 ? "s" : ""} enregistrée
                {sessions.length > 1 ? "s" : ""}
            </Text>

            <FlatList
                data={sessions}
                keyExtractor={(item) => String(item.id)}
                renderItem={renderSession}
                contentContainerStyle={{ paddingBottom: 24 }}
                ListEmptyComponent={
                    <Text align="center" style={{ marginTop: 40 }}>
                        Aucune sortie enregistrée.
                    </Text>
                }
            />
        </SafeAreaView>
    );
}
