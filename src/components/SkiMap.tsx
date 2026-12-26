import { getPoints, openSession } from "@/db";
import { useAccuracy } from "@/hooks/useAccuracy";
import { useAppTheme } from "@/themes/ThemeContext";
import { useLiveRefresh } from "@/utils/useLiveRefresh";
import {
    Camera,
    CameraRef,
    GeoJSONSource,
    Layer,
    Map,
    RasterSource,
    UserLocation,
} from "@maplibre/maplibre-react-native";
import { useAssets } from "expo-asset";
import * as Location from "expo-location";
import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Text from "./ui/Text";

const BASE_STYLE = "https://tiles.openfreemap.org/styles/liberty";

const PENTES =
    "https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0" +
    "&LAYER=GEOGRAPHICALGRIDSYSTEMS.SLOPES.MOUNTAIN&STYLE=normal&FORMAT=image/png" +
    "&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}";

export default function SkiMap() {
    const { top } = useSafeAreaInsets();
    const accuracy = useAccuracy();
    const cameraRef = useRef<CameraRef>(null);
    const { colors } = useAppTheme();
    const [active, setActive] = useState(false);
    const [trace, setTrace] = useState<[number, number][]>([]);
    const [assets] = useAssets([
        require("../../assets/ski/runs.geojson"),
        require("../../assets/ski/lifts.geojson"),
        require("../../assets/ski/stations.geojson"),
    ]);

    const recenter = async () => {
        try {
            const pos = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });
            cameraRef.current?.setStop({
                zoom: 14,
                center: [pos.coords.longitude, pos.coords.latitude],
                duration: 600,
            });
        } catch {
            Alert.alert("Position indisponible");
        }
    };

    useLiveRefresh(() => {
        const session = openSession();
        const points = session ? getPoints(session.id) : [];
        setTrace(
            points
                .filter((p) => p.accuracy != null && p.accuracy <= 25)
                .map((p) => [p.lon, p.lat])
        );
    });

    useFocusEffect(
        useCallback(() => {
            let focused = true;
            Location.requestForegroundPermissionsAsync().then((p) => {
                if (focused) setActive(p.granted);
            });
            return () => {
                focused = false;
                setActive(false);
            };
        }, [])
    );

    return (
        <View style={s.screen}>
            <Map style={s.screen} mapStyle={BASE_STYLE}>
                <Camera
                    ref={cameraRef}
                    initialViewState={{ center: [6.87, 45.92], zoom: 13 }}
                    trackUserLocation={active ? "default" : undefined}
                    zoom={14}
                />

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
                </RasterSource>

                {assets && (
                    <>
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
                                        "#2E9E44",
                                        "easy",
                                        "#1565C0",
                                        "intermediate",
                                        "#D32F2F",
                                        "advanced",
                                        "#111111",
                                        "expert",
                                        "#111111",
                                        "#F57C00",
                                    ],
                                }}
                            />
                        </GeoJSONSource>

                        <GeoJSONSource id="lifts" data={assets[1].localUri!}>
                            <Layer
                                id="lifts-line"
                                type="line"
                                source="lifts"
                                paint={{
                                    "line-color": "#444",
                                    "line-width": 2,
                                    "line-dasharray": [2, 1],
                                }}
                            />
                        </GeoJSONSource>

                        <GeoJSONSource id="stations" data={assets[2].localUri!}>
                            <Layer
                                id="stations-nom"
                                type="symbol"
                                source="stations"
                                maxzoom={11}
                                layout={{
                                    "text-field": ["get", "name"],
                                    "text-font": ["Noto Sans Regular"],
                                    "text-size": 13,
                                }}
                                paint={{
                                    "text-color": "#0B57D0",
                                    "text-halo-color": "#fff",
                                    "text-halo-width": 2,
                                }}
                            />
                        </GeoJSONSource>
                    </>
                )}

                {trace.length > 1 && (
                    <GeoJSONSource
                        id="trace"
                        data={{
                            type: "Feature",
                            properties: {},
                            geometry: { type: "LineString", coordinates: trace },
                        }}
                    >
                        <Layer
                            id="trace-line"
                            type="line"
                            paint={{ "line-color": "#D500F9", "line-width": 4 }}
                        />
                    </GeoJSONSource>
                )}

                {active && <UserLocation accuracy heading />}
            </Map>

            <Pressable style={[s.button, { top }]} onPress={recenter}>
                <Text style={s.buttonText}>Me recentrer</Text>
            </Pressable>
            <View
                style={{
                    position: "absolute",
                    left: 16,
                    top,
                    paddingVertical: 7,
                    paddingHorizontal: 10,
                    borderRadius: 16,
                    backgroundColor: colors.surface.default,
                }}
            >
                <Text>
                    {accuracy !== null
                        ? `± ${accuracy.toFixed(1).replace(".", ",")} m`
                        : "± ... m"}
                </Text>
            </View>
        </View>
    );
}

const s = StyleSheet.create({
    screen: { flex: 1 },
    button: {
        position: "absolute",
        right: 16,
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 28,
        backgroundColor: "#0B57D0",
    },
    buttonText: { color: "#fff", fontWeight: "700" },
    credits: {
        position: "absolute",
        left: 0,
        right: 0,
        padding: 4,
        backgroundColor: "#ffffffcc",
    },
    credit: { fontSize: 10, color: "#1F1F1F", textAlign: "center" },
});

