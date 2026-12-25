import { getValue, setValue } from "@/db";
import { buildIndex, Way } from "./compute";

type Resort = {
    south: number;
    west: number;
    north: number;
    east: number;
    ways: Way[];
};

let resort: Resort | undefined;
let index = buildIndex([]);
let lastTry = 0;

function use(r: Resort) {
    resort = r;
    index = buildIndex(r.ways);
}

export async function loadResort(lat: number, lon: number) {
    if (!resort) {
        const saved = getValue("resort");
        if (saved) use(JSON.parse(saved));
    }
    if (
        resort &&
        lat > resort.south &&
        lat < resort.north &&
        lon > resort.west &&
        lon < resort.east
    )
        return index;

    if (Date.now() - lastTry < 60000)
        throw new Error("Nouvel essai dans une minute");
    lastTry = Date.now();

    const south = lat - 0.07,
        north = lat + 0.07,
        west = lon - 0.1,
        east = lon + 0.1;
    const box = `${south},${west},${north},${east}`;
    const query = `[out:json][timeout:30];(way["piste:type"="downhill"](${box});way["aerialway"](${box}););out tags geom;`;
    const res = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "User-Agent": "Skibilibop/1.0",
        },
        body: `data=${encodeURIComponent(query)}`,
    });
    if (!res.ok) throw new Error(`Overpass : ${res.status}`);
    const json = await res.json();
    const ways: Way[] = json.elements
        .filter(
            (e: any) =>
                e.geometry &&
                !["station", "pylon", "goods"].includes(e.tags.aerialway)
        )
        .map((e: any) => ({
            kind: e.tags.aerialway ? "lift" : "piste",
            name: e.tags.name ?? e.tags["piste:name"] ?? e.tags.ref ?? "Sans nom",
            line: e.geometry.map((g: any) => [g.lat, g.lon]),
        }));
    use({ south, west, north, east, ways });
    setValue("resort", JSON.stringify(resort));
    return index;
}

export const currentIndex = () => index;
