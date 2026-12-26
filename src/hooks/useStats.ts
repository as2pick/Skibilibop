import { getPoints, getSessionById, openSession } from "@/db";
import { computeStats, Stats } from "@/stats/compute";
import { currentIndex, isCovered, loadResort } from "@/stats/resort";
import { useLiveRefresh } from "@/utils/useLiveRefresh";
import { useState } from "react";

export type LiveStats = Stats & { hasMap: boolean };

export function useStats() {
    const [stats, setStats] = useState<LiveStats>();

    useLiveRefresh(() => {
        try {
            const open = openSession();
            const session = open ? getSessionById(open.id) : null;
            const points = session ? getPoints(session.id) : [];
            if (!session || !points.length) {
                setStats(undefined); // pas d’anciennes valeurs à l’écran
                return;
            }

            const last = points[points.length - 1];

            // Sans await : le cache est lu immédiatement, le réseau attend en fond
            loadResort(last.lat, last.lon).catch((error) =>
                console.warn("Pistes indisponibles :", error)
            );

            const result = computeStats(
                points,
                currentIndex(),
                session.started_at,
                session.ended_at ?? Date.now()
            );

            setStats({ ...result, hasMap: isCovered(last.lat, last.lon) });
        } catch (error) {
            console.warn("Erreur de calcul des statistiques :", error);
        }
    });

    return stats;
}

