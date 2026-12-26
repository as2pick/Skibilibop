import { Camera, GeoJSONSource, Layer, Map } from "@maplibre/maplibre-react-native";
import { Alert, View } from "react-native";

import type { Point } from "@/db";
import { useAssets } from "expo-asset";

const BASE_STYLE = "https://tiles.openfreemap.org/styles/liberty";
const PENTES =
    "https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0" +
    "&LAYER=GEOGRAPHICALGRIDSYSTEMS.SLOPES.MOUNTAIN&STYLE=normal&FORMAT=image/png" +
    "&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}";

type Props = {
    points: Point[];
    onTouch: (touching: boolean) => void;
};

export default function TraceMap({ points, onTouch }: Props) {
    const [assets] = useAssets([
        require("../../assets/ski/runs.geojson"),
        require("../../assets/ski/lifts.geojson"),
        require("../../assets/ski/stations.geojson"),
    ]);

    const good = points.filter((p) => p.accuracy !== null && p.accuracy <= 25);
    if (good.length < 2) return null;

    const segments: [number, number][][] = [[]];
    let west = 180,
        south = 90,
        east = -180,
        north = -90;

    good.forEach((p, i) => {
        if (i && p.t - good[i - 1].t > 30000) segments.push([]);
        segments[segments.length - 1].push([p.lon, p.lat]);
        west = Math.min(west, p.lon);
        east = Math.max(east, p.lon);
        south = Math.min(south, p.lat);
        north = Math.max(north, p.lat);
    });

    const first = good[0];
    const last = good[good.length - 1];

    const dot = (id: string, p: Point, color: string) => (
        <GeoJSONSource
            id={id}
            data={{
                type: "Feature",
                properties: {},
                geometry: { type: "Point", coordinates: [p.lon, p.lat] },
            }}
        >
            <Layer
                id={`${id}-circle`}
                type="circle"
                paint={{
                    "circle-radius": 7,
                    "circle-color": color,
                    "circle-stroke-color": "#FFFFFF",
                    "circle-stroke-width": 3,
                }}
            />
        </GeoJSONSource>
    );

    return (
        <View
            style={{ height: 280, borderRadius: 24, overflow: "hidden" }}
            onTouchStart={() => onTouch(true)}
            onTouchEnd={(e) => {
                // encore un doigt posé (pincement) : on reste bloqué
                if (e.nativeEvent.touches.length === 0) onTouch(false);
            }}
            onTouchCancel={() => onTouch(false)}
        >
            <Map
                style={{ flex: 1 }}
                mapStyle={BASE_STYLE}
                // nécessaire sur Android pour les coins arrondis dans un ScrollView
                androidView="texture"
                // carte fixe : le doigt fait défiler l'écran
                // dragPan={false}
                // touchZoom={false}
                touchRotate={false}
                touchPitch={false}
            >
                <Camera
                    initialViewState={{
                        bounds: [west, south, east, north],
                        padding: { top: 32, right: 32, bottom: 32, left: 32 },
                    }}
                />
                {/* 
                <RasterSource
                    id="pentes"
                    tiles={[PENTES]}
                    tileSize={256}
                    maxzoom={17}
                >
                    <Layer
                        id="pentes-layer"
                        type="raster"
                        source="pentes"
                        paint={{ "raster-opacity": 0.5 }}
                    />
                </RasterSource> */}
                {assets && (
                    <GeoJSONSource
                        id="runs"
                        data={assets[0].localUri!}
                        onPress={(e) =>
                            Alert.alert(
                                e.nativeEvent.features[0]?.properties?.name ??
                                    "Piste sans nom"
                            )
                        }
                    >
                        <Layer
                            id="runs-line"
                            type="line"
                            source="runs"
                            paint={{
                                "line-width": 3,
                                "line-color": [
                                    "match",
                                    ["get", "difficulty"],
                                    "novice",
                                    "hsla(132, 55%, 40%, .35)",
                                    "easy",
                                    "hsla(212, 80%, 42%, .35)",
                                    "intermediate",
                                    "hsla(0, 65%, 51%, .35)",
                                    "advanced",
                                    "hsla(0, 0%, 7%, .35)",
                                    "expert",
                                    "hsla(0, 0%, 7%, .35)",
                                    "hsla(30, 100%, 48%, .35)",
                                ],
                            }}
                        />
                    </GeoJSONSource>
                )}

                <GeoJSONSource
                    id="session-trace"
                    data={{
                        type: "Feature",
                        properties: {},
                        geometry: {
                            type: "MultiLineString",
                            coordinates: segments.filter((s) => s.length > 1),
                        },
                    }}
                >
                    <Layer
                        id="session-trace-line"
                        type="line"
                        paint={{ "line-color": "#D500F9", "line-width": 3 }}
                        layout={{ "line-join": "round", "line-cap": "round" }}
                    />
                </GeoJSONSource>

                {dot("start", first, "#2E9E44")}
                {dot("finish", last, "#D32F2F")}
            </Map>
        </View>
    );
}

