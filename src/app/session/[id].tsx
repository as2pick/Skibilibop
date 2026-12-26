import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, View } from "react-native";

import { Text } from "@/components";
import { getSessionStats } from "@/stats/sessionStats";
import { formatSpeed } from "@/utils/format";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SessionDetails() {
    const { id } = useLocalSearchParams<{ id: string }>();

    const [data, setData] = useState<any>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        getSessionStats(Number(id))
            .then(setData)
            .catch((e) => setError(e.message));
    }, [id]);

    if (error) {
        return <Text>{error}</Text>;
    }

    if (!data) {
        return <ActivityIndicator />;
    }

    const { stats, session } = data;

    const km = (m: number) => (m / 1000).toFixed(2);

    const minutes = (s: number) => `${Math.floor(s / 60)} min`;

    return (
        <SafeAreaView>
            <ScrollView style={{ padding: 20 }}>
                <Text size={26} weight="bold">
                    Statistiques de la sortie #{session.id}
                </Text>

                <Text>Distance totale : {km(stats.totalDistance)} km</Text>
                <Text>Distance skiée : {km(stats.skiDistance)} km</Text>
                <Text>Distance remontées : {km(stats.liftDistance)} km</Text>

                <Text>Durée totale : {minutes(stats.duration)}</Text>
                <Text>Temps de ski : {minutes(stats.skiTime)}</Text>
                <Text>Temps remontées : {minutes(stats.liftTime)}</Text>
                <Text>Temps d'arrêt : {minutes(stats.stopTime)}</Text>

                <Text>
                    Vitesse moyenne : {formatSpeed(stats.averageSkiSpeed)} km/h
                </Text>

                <Text>Vitesse maximale : {formatSpeed(stats.maxSpeed)} km/h</Text>

                <Text>Piste du record : {stats.maxSpeedSlope}</Text>

                <Text>Nombre de descentes : {stats.runs.length}</Text>

                <Text>Nombre de remontées : {stats.lifts.length}</Text>

                <Text weight="bold" size={20}>
                    Descentes
                </Text>

                {stats.runs.map((run: any, i: number) => (
                    <View key={i} style={{ marginVertical: 8 }}>
                        <Text>Descente {i + 1}</Text>
                        <Text>Distance : {km(run.distance)} km</Text>
                        <Text>Durée : {minutes(run.duration)}</Text>
                        <Text>Vitesse max : {formatSpeed(run.maxSpeed)} km/h</Text>
                        <Text>Pistes : {run.pistes.join(", ")}</Text>
                    </View>
                ))}

                <Text weight="bold" size={20}>
                    Remontées empruntées
                </Text>

                {stats.lifts.map((lift: string, i: number) => (
                    <Text key={i}>
                        {i + 1}. {lift}
                    </Text>
                ))}
            </ScrollView>
        </SafeAreaView>
    );
}
