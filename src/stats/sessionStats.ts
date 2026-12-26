import { getPoints, getSessionById } from "@/db";
import { computeStats } from "./compute";
import { currentIndex, loadResort } from "./resort";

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

    let index = currentIndex();
    try {
        index = await loadResort(points[0].lat, points[0].lon);
    } catch (error) {
        console.warn("Pistes indisponibles :", error);
        index = currentIndex();
    }
    const stats = computeStats(points, index, startedAt, endedAt);

    return {
        session,
        stats,
        points,
    };
}
