import { getValue, setValue } from "@/db";
import { isCovered } from "@/stats/resort";
import { getSessionStats } from "@/stats/sessionStats";
import { useEffect, useState } from "react";

type Session = { id: number; ended_at: number | null };

export function useSessionDistances(sessions: Session[]) {
    const [distances, setDistances] = useState<Record<number, number>>({});

    useEffect(() => {
        let cancelled = false;

        (async () => {
            for (const session of sessions) {
                if (cancelled) return;
                if (session.ended_at === null) continue;

                const key = `km:${session.id}`;
                const saved = getValue(key);
                let meters = saved ? Number(saved) : undefined;

                if (meters === undefined) {
                    await new Promise((resolve) => setTimeout(resolve, 0));
                    try {
                        const { stats, points } = await getSessionStats(session.id);
                        if (!isCovered(points[0].lat, points[0].lon)) continue;
                        meters = stats.skiDistance;
                        setValue(key, String(meters));
                    } catch {
                        continue;
                    }
                }

                const value = meters;
                if (!cancelled) setDistances((d) => ({ ...d, [session.id]: value }));
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [sessions]);

    return distances;
}
