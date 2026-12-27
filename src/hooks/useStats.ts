import { getPoints, getSessionById, openSession } from "@/db";
import { buildIndex, computeStats, Stats } from "@/stats/compute";
import { indexFor, loadWays } from "@/stats/resort";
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
                setStats(undefined);
                return;
            }
            loadWays().catch((error) => console.warn("Pistes illisibles :", error));

            const area = indexFor(points);
            const result = computeStats(
                points,
                area?.index ?? buildIndex([]),
                session.started_at,
                session.ended_at ?? Date.now()
            );

            setStats({ ...result, hasMap: !!area?.count });
        } catch (error) {
            console.warn("Erreur de calcul des statistiques :", error);
        }
    });

    return stats;
}

