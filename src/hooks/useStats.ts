import { getPoints, getSession, setValue } from "@/db";
import { computeStats, Stats } from "@/stats/compute";
import { currentIndex, loadResort } from "@/stats/ressort";
import { useLiveRefresh } from "@/utils/useLiveRefresh";
import { useCallback, useRef, useState } from "react";
async function computeLast(): Promise<Stats | undefined> {
    const session = getSession();
    if (!session) return;

    const points = getPoints(session.id);
    if (!points.length) return;

    const last = points[points.length - 1];

    try {
        await loadResort(last.lat, last.lon);
    } catch (error) {
        console.warn("Impossible de charger les pistes :", error);
    }

    const stats = computeStats(
        points,
        currentIndex(),
        session.started_at,
        session.ended_at ?? Date.now()
    );

    setValue(`stats:${session.id}`, JSON.stringify(stats));

    return stats;
}
export function useStats() {
    const [stats, setStats] = useState<Stats>();
    const calculating = useRef(false);

    const refresh = useCallback(async () => {
        if (calculating.current) return;

        calculating.current = true;

        try {
            const session = getSession();
            if (!session) {
                setStats(undefined);
                return;
            }

            const points = getPoints(session.id);
            if (!points.length) return;

            const last = points[points.length - 1];

            await loadResort(last.lat, last.lon);

            const result = computeStats(
                points,
                currentIndex(),
                session.started_at,
                session.ended_at ?? Date.now()
            );

            setValue(`stats:${session.id}`, JSON.stringify(result));
            setStats(result);
        } catch (error) {
            console.warn("Erreur de calcul des statistiques :", error);
        } finally {
            calculating.current = false;
        }
    }, []);

    useLiveRefresh(refresh);

    return stats;
}
