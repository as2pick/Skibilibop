import type { Point } from "@/db";

export type Way = {
  kind: "piste" | "lift";
  name: string;
  line: [number, number][]; // [lat, lon]
};
type Seg = { way: Way; a: [number, number]; b: [number, number] };
type Index = Map<string, Seg[]>;
export type Run = {
  pistes: string[];
  distance: number;
  duration: number;
  vmax: number;
};

const CELL = 0.001; // environ 100 m
const key = (i: number, j: number) => `${i}:${j}`;
const K = 111320;

export function buildIndex(ways: Way[]): Index {
  const index: Index = new Map();
  for (const way of ways) {
    for (let n = 1; n < way.line.length; n++) {
      const a = way.line[n - 1],
        b = way.line[n];
      const range = (k: 0 | 1) => [
        Math.floor(Math.min(a[k], b[k]) / CELL),
        Math.floor(Math.max(a[k], b[k]) / CELL),
      ];
      const [i0, i1] = range(0),
        [j0, j1] = range(1);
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

function vector(a: [number, number], b: [number, number]) {
  return [
    (b[1] - a[1]) * K * Math.cos((a[0] * Math.PI) / 180),
    (b[0] - a[0]) * K,
  ];
}

function distanceTo(p: [number, number], s: Seg) {
  const [ax, ay] = vector(p, s.a),
    [bx, by] = vector(p, s.b);
  const dx = bx - ax,
    dy = by - ay,
    len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len)) : 0;
  return Math.hypot(ax + t * dx, ay + t * dy);
}

// Ligne la plus proche (30 m max). Une remontée doit être suivie vers le haut.
function match(
  index: Index,
  p: [number, number],
  move: number[],
  kind: Way["kind"],
) {
  const i = Math.floor(p[0] / CELL),
    j = Math.floor(p[1] / CELL);
  let best: Way | undefined,
    bestD = 30;
  for (let x = i - 1; x <= i + 1; x++)
    for (let y = j - 1; y <= j + 1; y++)
      for (const s of index.get(key(x, y)) ?? []) {
        if (s.way.kind !== kind) continue;
        const d = distanceTo(p, s);
        if (d >= bestD) continue;
        if (kind === "lift") {
          const [ux, uy] = vector(s.a, s.b);
          const norm = Math.hypot(ux, uy) * Math.hypot(move[0], move[1]);
          if (!norm || (ux * move[0] + uy * move[1]) / norm < 0.85) continue;
        }
        best = s.way;
        bestD = d;
      }
  return best;
}

type Step = {
  dt: number;
  d: number;
  speed: number;
  moving: boolean;
  p: Point;
  lift?: Way;
  piste?: Way;
};

export function computeStats(
  points: Point[],
  index: Index,
  startedAt: number,
  endedAt: number,
) {
  const good = points.filter((p) => p.accuracy != null && p.accuracy <= 25);
  const steps: Step[] = [];
  for (let n = 1; n < good.length; n++) {
    const a = good[n - 1],
      p = good[n];
    const dt = (p.t - a.t) / 1000;
    const from: [number, number] = [a.lat, a.lon],
      to: [number, number] = [p.lat, p.lon];
    const move = vector(from, to);
    const d = Math.hypot(move[0], move[1]);
    if (dt <= 0 || d / dt > 45) continue; // saut GPS
    const speed = p.speed ?? d / dt;
    const moving = dt <= 30 && speed > 1.5;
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

  // Une remontée n'est validée qu'après 150 m suivis (évite les croisements)
  for (let i = 0; i < steps.length; ) {
    let j = i,
      length = 0;
    while (j < steps.length && steps[j].lift === steps[i].lift)
      length += steps[j++].d;
    if (steps[i].lift && length < 150)
      for (let k = i; k < j; k++) steps[k].lift = undefined;
    i = j;
  }

  let totalDistance = 0,
    skiDistance = 0,
    liftDistance = 0,
    skiTime = 0,
    liftTime = 0;
  let vmax = 0,
    vmaxAt: Point | undefined,
    vmaxPiste = "";
  const runs: Run[] = [];
  const lifts: string[] = [];
  let run: (Run & { byPiste: Map<string, number> }) | undefined;
  let lastLift: Way | undefined;

  const endRun = () => {
    if (run && run.distance >= 200) {
      const pistes = [...run.byPiste]
        .filter(([, m]) => m >= 100)
        .map(([name]) => name);
      runs.push({
        pistes,
        distance: run.distance,
        duration: run.duration,
        vmax: run.vmax,
      });
    }
    run = undefined;
  };

  for (let n = 0; n < steps.length; n++) {
    const s = steps[n];
    totalDistance += s.d;
    if (s.lift) {
      endRun();
      liftDistance += s.d;
      if (s.dt <= 30) liftTime += s.dt;
      if (s.lift !== lastLift) lifts.push(s.lift.name);
      lastLift = s.lift;
      continue;
    }
    if (!s.moving) continue;
    lastLift = undefined;
    run ??= {
      pistes: [],
      distance: 0,
      duration: 0,
      vmax: 0,
      byPiste: new Map(),
    };
    run.distance += s.d;
    run.duration += s.dt;
    skiDistance += s.d;
    skiTime += s.dt;
    if (s.piste)
      run.byPiste.set(s.piste.name, (run.byPiste.get(s.piste.name) ?? 0) + s.d);
    // vMax confirmée par deux points consécutifs
    const prev = steps[n - 1];
    if (prev?.moving && !prev.lift && s.dt <= 3) {
      const v = Math.min(prev.speed, s.speed);
      run.vmax = Math.max(run.vmax, v);
      if (v > vmax) {
        vmax = v;
        vmaxAt = s.p;
        vmaxPiste = s.piste?.name ?? "Hors piste";
      }
    }
  }
  endRun();

  const last = steps[steps.length - 1];
  const duration = (endedAt - startedAt) / 1000;
  return {
    currentSpeed: last && endedAt - last.p.t < 15000 ? last.speed : 0,
    current: last?.lift?.name ?? last?.piste?.name ?? "Inconnue",
    vmax,
    vmaxAt: vmaxAt?.t ?? null,
    vmaxLat: vmaxAt?.lat ?? null,
    vmaxLon: vmaxAt?.lon ?? null,
    vmaxPiste,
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
  };
}

export type Stats = ReturnType<typeof computeStats>;
