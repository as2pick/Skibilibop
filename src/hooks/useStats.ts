import { getPoints, getSession, setValue } from "@/db";
import { computeStats, Stats } from "@/stats/compute";
import { currentIndex, loadResort } from "@/stats/ressort";
import { useLiveRefresh } from "@/utils/useLiveRefresh";
import { useState } from "react";

function computeLast(): Stats | undefined {
    const session = getSession();
    if (!session) return;
    const points = getPoints(session.id);
    if (!points.length) return;

    const last = points[points.length - 1];
    loadResort(last.lat, last.lon).catch(() => {});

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
    useLiveRefresh(() => setStats(computeLast()));
    return stats;
}
