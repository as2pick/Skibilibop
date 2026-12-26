import type { Point } from "@/db";

// A "way" is a mapped feature on the resort: either a ski run (piste) or a ski lift.
// `line` is the polyline geometry as [lat, lon] pairs.
export type Way = {
    kind: "piste" | "lift";
    name: string;
    line: [number, number][]; // lat lon
    difficulty?: SlopeDifficulty;
    liftType?: string;
};

// A single segment (a-b) of a way, used for point-to-segment matching.
type Seg = { way: Way; a: [number, number]; b: [number, number] };

// Spatial index: grid cell key "i:j" -> segments that may cross that cell.
type Index = Map<string, Seg[]>;

export type SlopeDifficulty = "verte" | "bleue" | "rouge" | "noire" | "inconnue";

// A detected ski run: the pistes it followed, its length, duration and top speed.
export type Run = {
    pistes: string[];
    distance: number;
    duration: number;
    maxSpeed: number;
};

const CELL = 0.001; // about 100 m in degrees; grid cell size for the spatial index
const key = (i: number, j: number) => `${i}:${j}`;
const K = 111320; // meters per degree of latitude (approx.)

// Index every segment of every way into the grid cells its bounding box touches,
// so nearby-segment lookups only scan a few cells.
export function buildIndex(ways: Way[]): Index {
    const index: Index = new Map();
    for (const way of ways) {
        for (let n = 1; n < way.line.length; n++) {
            const a = way.line[n - 1],
                b = way.line[n];
            // Bounding box of the segment, in grid cell coordinates.
            const range = (k: 0 | 1) => [
                Math.floor(Math.min(a[k], b[k]) / CELL),
                Math.floor(Math.max(a[k], b[k]) / CELL),
            ];
            const [i0, i1] = range(0),
                [j0, j1] = range(1);
            // Register the segment in every cell of its bounding box.
            for (let i = i0; i <= i1; i++)
                for (let j = j0; j <= j1; j++) {
                    const c = key(i, j);
                    if (!index.has(c)) index.set(c, []);
                    index.get(c)!.push({ way, a, b });
                }
        }
    }
    return index;
}

// Convert a lat/lon delta into approximate meters (x = east, y = north),
// relative to point `a` (longitude is scaled by cos(lat) to account for convergence).
function vector(a: [number, number], b: [number, number]) {
    return [(b[1] - a[1]) * K * Math.cos((a[0] * Math.PI) / 180), (b[0] - a[0]) * K];
}

// Distance in meters from point p to segment s (projected, clamped to the segment).
function distanceTo(p: [number, number], s: Seg) {
    const [ax, ay] = vector(p, s.a),
        [bx, by] = vector(p, s.b);
    const dx = bx - ax,
        dy = by - ay,
        len = dx * dx + dy * dy;
    // Projection factor t in [0, 1]: 0 = at a, 1 = at b, clamped outside.
    const t = len ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len)) : 0;
    return Math.hypot(ax + t * dx, ay + t * dy);
}

// Distance between the point projected onto the route and its endpoint
function remainingDistance(p: [number, number], line: [number, number][]) {
    let closest = Infinity;
    let remaining = 0;
    let after = 0; // the length following the segment under consideration

    for (let n = line.length - 1; n > 0; n--) {
        const [ax, ay] = vector(p, line[n - 1]),
            [bx, by] = vector(p, line[n]);
        const dx = bx - ax,
            dy = by - ay,
            length = Math.hypot(dx, dy);
        const t = length
            ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (length * length)))
            : 0;
        const d = Math.hypot(ax + t * dx, ay + t * dy);
        if (d < closest) {
            closest = d;
            remaining = after + (1 - t) * length;
        }
        after += length;
    }
    return remaining;
}

// Find the closest way of the given kind within 30 m of point p.
// For lifts, the movement vector must be aligned with the segment direction
// (cosine >= 0.85) so a lift is only matched when moving uphill along it.
function match(
    index: Index,
    p: [number, number],
    move: number[],
    kind: Way["kind"]
) {
    const i = Math.floor(p[0] / CELL),
        j = Math.floor(p[1] / CELL);
    let best: Way | undefined,
        bestD = 30; // max matching distance: 30 m
    // Scan the 3x3 neighborhood of cells around p.
    for (let x = i - 1; x <= i + 1; x++)
        for (let y = j - 1; y <= j + 1; y++)
            for (const s of index.get(key(x, y)) ?? []) {
                if (s.way.kind !== kind) continue;
                const d = distanceTo(p, s);
                if (d >= bestD) continue; // not closer than the current best
                if (kind === "lift") {
                    // Direction check: the skier's motion must follow the lift's direction.
                    const [ux, uy] = vector(s.a, s.b);
                    const norm = Math.hypot(ux, uy) * Math.hypot(move[0], move[1]);
                    if (!norm || (ux * move[0] + uy * move[1]) / norm < 0.85)
                        continue;
                }
                best = s.way;
                bestD = d;
            }
    return best;
}

// One processed GPS step between two consecutive points.
type Step = {
    dt: number; // seconds since previous point
    d: number; // distance in meters since previous point
    speed: number; // speed in m/s
    moving: boolean; // true if recently active (not a long stop)
    p: Point; // the GPS point at the end of this step
    lift?: Way; // lift matched at this point, if any
    piste?: Way; // piste matched at this point, if any
};

// Main entry point: turn raw GPS points into ski-day statistics.
export function computeStats(
    points: Point[],
    index: Index,
    startedAt: number,
    endedAt: number
) {
    // Keep only reasonably accurate fixes (<= 25 m).
    const good = points.filter((p) => p.accuracy != null && p.accuracy <= 25);
    const steps: Step[] = [];
    // Build one step per pair of consecutive points.
    for (let n = 1; n < good.length; n++) {
        const a = good[n - 1],
            p = good[n];
        const dt = (p.t - a.t) / 1000;
        const from: [number, number] = [a.lat, a.lon],
            to: [number, number] = [p.lat, p.lon];
        const move = vector(from, to);
        const d = Math.hypot(move[0], move[1]);
        if (dt <= 0 || d / dt > 45) continue; // GPS jump: negative time or > 45 m/s
        const speed = p.speed ?? d / dt; // prefer device-reported speed
        const moving = dt <= 30 && speed > 1.5; // active if recent and not idle
        // A lift is only plausible below 12 m/s (45 km/h).
        const lift = speed < 12 ? match(index, to, move, "lift") : undefined;
        steps.push({
            dt,
            d,
            speed,
            moving,
            p,
            lift,
            piste: match(index, to, move, "piste"),
        });
    }

    // A lift is only confirmed after 150 m of continuous following
    // (avoids matching lifts when merely crossing under them).
    for (let i = 0; i < steps.length; ) {
        let j = i,
            length = 0;
        // Extend the run of consecutive steps matching the same lift.
        while (j < steps.length && steps[j].lift === steps[i].lift)
            length += steps[j++].d;
        if (steps[i].lift && length < 150)
            for (let k = i; k < j; k++) steps[k].lift = undefined;
        i = j;
    }

    // Same lift on both sides of a short GPS dropout: glue them back together.
    let end = -1;
    for (let i = 0; i < steps.length; i++) {
        const name = steps[i].lift?.name;
        if (!name) continue;
        if (end >= 0 && i > end + 1 && steps[end].lift!.name === name) {
            const gap = steps.slice(end + 1, i);
            const gapDistance = gap.reduce((sum, x) => sum + x.d, 0);

            const gapDuration = gap.reduce((sum, x) => sum + x.dt, 0);

            // Small gap (< 300 m, <= 30 s): attribute it to the same lift.
            if (gapDistance < 300 && gapDuration <= 30) {
                for (const x of gap) {
                    x.lift = steps[end].lift;
                }
            }
        }
        end = i;
    }

    let totalDistance = 0,
        skiDistance = 0,
        liftDistance = 0,
        skiTime = 0,
        liftTime = 0;
    let maxSpeed = 0,
        maxSpeedAt: Point | undefined,
        maxSpeedSlope = "";
    const runs: Run[] = [];
    const lifts: string[] = []; // lifts taken, in order
    let run: (Run & { byPiste: Map<string, number> }) | undefined; // run being built
    let lastLift: Way | undefined;

    // Close the current run: keep it only if long enough (>= 200 m),
    // and list the pistes ridden for at least 100 m.
    const endRun = () => {
        if (run && run.distance >= 200) {
            const pistes = [...run.byPiste]
                .filter(([, m]) => m >= 100)
                .map(([name]) => name);
            runs.push({
                pistes,
                distance: run.distance,
                duration: run.duration,
                maxSpeed: run.maxSpeed,
            });
        }
        run = undefined;
    };

    // Final pass: accumulate totals and split the day into runs and lifts.
    for (let n = 0; n < steps.length; n++) {
        const s = steps[n];
        totalDistance += s.d;
        if (s.lift) {
            // On a lift: close any open run and count lift time/distance.
            endRun();
            liftDistance += s.d;
            if (s.dt <= 30) liftTime += s.dt;
            if (s.lift.name !== lastLift?.name) lifts.push(s.lift.name);
            lastLift = s.lift;
            continue;
        }
        if (!s.moving) continue; // stopped: ignore
        lastLift = undefined;
        // Skiing: open a run if none is active.
        run ??= {
            pistes: [],
            distance: 0,
            duration: 0,
            maxSpeed: 0,
            byPiste: new Map(),
        };
        run.distance += s.d;
        run.duration += s.dt;
        skiDistance += s.d;
        skiTime += s.dt;
        // Credit the distance to the matched piste, if any.
        if (s.piste)
            run.byPiste.set(
                s.piste.name,
                (run.byPiste.get(s.piste.name) ?? 0) + s.d
            );
        // maxSpeed = median of 3 consecutive moving points: a single outlier is ignored,
        // but a short real peak counts more than with a two-point minimum.
        const prev = steps[n - 1],
            prev2 = steps[n - 2];
        if (
            prev?.moving &&
            !prev.lift &&
            prev2?.moving &&
            !prev2.lift &&
            prev.dt <= 3 &&
            s.dt <= 3
        ) {
            const v = [prev2.speed, prev.speed, s.speed].sort((a, b) => a - b)[1];
            run.maxSpeed = Math.max(run.maxSpeed, v);
            if (v > maxSpeed) {
                maxSpeed = v;
                maxSpeedAt = s.p;
                maxSpeedSlope = s.piste?.name ?? "Hors piste";
            }
        }
    }
    endRun();

    // Wrap up: overall day stats.
    const last = steps[steps.length - 1];
    const currentKind: "lift" | "piste" | "none" = last?.lift
        ? "lift"
        : last?.piste
          ? "piste"
          : "none";
    const duration = (endedAt - startedAt) / 1000;
    return {
        // Current speed: last point's speed if seen in the last 15 s, else 0.
        currentSpeed: last && endedAt - last.p.t < 15000 ? last.speed : 0,
        current: last?.lift?.name ?? last?.piste?.name ?? "Inconnue",
        currentKind,
        currentDifficulty: last?.lift
            ? "inconnue"
            : (last?.piste?.difficulty ?? "inconnue"),
        maxSpeed,
        maxSpeedAt: maxSpeedAt?.t ?? null,
        maxSpeedLat: maxSpeedAt?.lat ?? null,
        maxSpeedLon: maxSpeedAt?.lon ?? null,
        maxSpeedSlope,
        totalDistance,
        skiDistance,
        liftDistance,
        duration,
        skiTime,
        liftTime,
        stopTime: Math.max(0, duration - skiTime - liftTime),
        averageSkiSpeed: skiTime ? skiDistance / skiTime : 0,
        runs,
        lifts,
        altitude: last?.p.alt ?? null,
        liftType: last?.lift?.liftType,
        liftRemaining: last?.lift
            ? remainingDistance([last.p.lat, last.p.lon], last.lift.line)
            : null,
    };
}

export type Stats = ReturnType<typeof computeStats>;
