import { getPoints, getSessionById } from "@/db";
import { buildIndex, computeStats } from "./compute";
import { indexFor, loadWays } from "./resort";

export async function getSessionStats(id: number) {
    const session = getSessionById(id);

    if (!session) {
        throw new Error("Session introuvable");
    }

    const points = getPoints(id);

    if (points.length < 2) {
        throw new Error("Pas assez de données GPS");
    }

    const startedAt = session.started_at;
    const endedAt = session.ended_at ?? Date.now();

    await loadWays();
    const area = indexFor(points);

    const stats = computeStats(
        points,
        area?.index ?? buildIndex([]),
        startedAt,
        endedAt
    );

    return {
        session,
        stats,
        points,
        hasMap: !!area?.count,
    };
}

