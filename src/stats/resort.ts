import { Asset } from "expo-asset";
import { File } from "expo-file-system";
import { buildIndex, SlopeDifficulty, Way } from "./compute";

type Box = { south: number; west: number; north: number; east: number };

const DIFFICULTY: Record<string, SlopeDifficulty> = {
    novice: "verte",
    easy: "bleue",
    intermediate: "rouge",
    advanced: "noire",
    expert: "noire",
};

const MARGIN = 0.02;

let ways: (Way & Box)[] | undefined;
let loading: Promise<void> | undefined;
let cache: (Box & { index: ReturnType<typeof buildIndex>; count: number })[] = [];

async function readFeatures(module: number): Promise<any[]> {
    const asset = await Asset.fromModule(module).downloadAsync();
    return JSON.parse(await new File(asset.localUri!).text()).features;
}

function toWays(features: any[], kind: Way["kind"]) {
    const result: (Way & Box)[] = [];

    for (const { geometry, properties } of features) {
        if (["station", "pylon", "goods"].includes(properties.liftType)) continue;

        const lines: number[][][] =
            geometry.type === "LineString"
                ? [geometry.coordinates]
                : geometry.type === "MultiPolygon"
                  ? geometry.coordinates.flat()
                  : geometry.type === "Point"
                    ? []
                    : geometry.coordinates;

        for (const coordinates of lines) {
            const box = { south: 90, west: 180, north: -90, east: -180 };
            const line = coordinates.map(([lon, lat]): [number, number] => {
                box.south = Math.min(box.south, lat);
                box.north = Math.max(box.north, lat);
                box.west = Math.min(box.west, lon);
                box.east = Math.max(box.east, lon);
                return [lat, lon];
            });
            result.push({
                kind,
                name: properties.name ?? "Sans nom",
                difficulty: DIFFICULTY[properties.difficulty] ?? "inconnue",
                liftType: properties.liftType ?? undefined,
                line,
                ...box,
            });
        }
    }
    return result;
}

export function loadWays() {
    loading ??= (async () => {
        const runs = await readFeatures(require("../../assets/ski/runs.geojson"));
        const lifts = await readFeatures(require("../../assets/ski/lifts.geojson"));
        ways = [...toWays(runs, "piste"), ...toWays(lifts, "lift")];
    })().catch((error) => {
        loading = undefined;
        throw error;
    });
    return loading;
}

export function indexFor(points: { lat: number; lon: number }[]) {
    if (!ways || !points.length) return;

    const need = { south: 90, west: 180, north: -90, east: -180 };
    for (const { lat, lon } of points) {
        need.south = Math.min(need.south, lat);
        need.north = Math.max(need.north, lat);
        need.west = Math.min(need.west, lon);
        need.east = Math.max(need.east, lon);
    }

    const found = cache.find(
        (c) =>
            need.south >= c.south &&
            need.north <= c.north &&
            need.west >= c.west &&
            need.east <= c.east
    );
    if (found) return found;

    const box = {
        south: need.south - MARGIN,
        north: need.north + MARGIN,
        west: need.west - MARGIN,
        east: need.east + MARGIN,
    };
    const inside = ways.filter(
        (w) =>
            w.north >= box.south &&
            w.south <= box.north &&
            w.east >= box.west &&
            w.west <= box.east
    );
    const entry = { ...box, index: buildIndex(inside), count: inside.length };
    cache = [entry, ...cache].slice(0, 2);
    return entry;
}

