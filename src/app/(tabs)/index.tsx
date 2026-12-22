import { Text } from "@/components";
import { getPoints, lastSession, Point, resetAll } from "@/db";
import { isTracking, startTracking, stopTracking } from "@/tasks/tracking";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";

function meters(a: Point, b: Point) {
  const rad = Math.PI / 180;
  const x = (b.lon - a.lon) * rad * Math.cos(((a.lat + b.lat) / 2) * rad);
  const y = (b.lat - a.lat) * rad;
  return Math.hypot(x, y) * 6371000;
}

function summary(points: Point[]) {
  let distance = 0,
    max = 0,
    down = 0;
  let prev: Point | undefined;
  let ref: number | undefined;
  for (const p of points) {
    if (p.accuracy == null || p.accuracy > 25) continue; // point imprécis
    if (prev) distance += meters(prev, p);
    prev = p;
    max = Math.max(max, p.speed ?? 0);
    if (p.alt == null) continue;
    // seuil de 5 m contre le bruit de l'altitude GPS
    if (ref === undefined || p.alt > ref + 5) ref = p.alt;
    else if (p.alt < ref - 5) {
      down += ref - p.alt;
      ref = p.alt;
    }
  }
  return (
    `${points.length} points\n${(distance / 1000).toFixed(2)} km\n` +
    `${(max * 3.6).toFixed(0)} km/h max\n${down.toFixed(0)} m descendus`
  );
}

export default function Index() {
  const [recording, setRecording] = useState(false);
  const [text, setText] = useState("");

  const refresh = () => {
    const s = lastSession();
    setText(s ? summary(getPoints(s.id)) : "Aucune session");
  };

  useEffect(() => {
    isTracking().then(setRecording);
    refresh();
    const timer = setInterval(refresh, 10000);
    return () => clearInterval(timer);
  }, []);

  async function toggle() {
    try {
      if (recording) {
        await stopTracking();
        setRecording(false);
      } else if (await startTracking()) {
        setRecording(true);
      } else {
        Alert.alert("Autorisez la position « Toujours » pour enregistrer.");
      }
      refresh();
    } catch (e) {
      Alert.alert("Erreur", String(e));
    }
  }

  async function exportCsv() {
    const s = lastSession();
    if (!s) return;
    const rows = getPoints(s.id).map((p) => Object.values(p).join(","));
    const file = new File(Paths.cache, `session-${s.id}.csv`);
    file.create({ overwrite: true });
    file.write(
      ["t,lat,lon,alt,speed,heading,accuracy,alt_accuracy", ...rows].join("\n"),
    );
    await Sharing.shareAsync(file.uri, { mimeType: "text/csv" });
  }

  function confirmReset() {
    Alert.alert(
      "Tout effacer ?",
      "Toutes les sessions seront supprimées définitivement.",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Effacer",
          style: "destructive",
          onPress: () => {
            resetAll();
            refresh();
          },
        },
      ],
    );
  }

  return (
    <View style={s.screen}>
      <Text align="center" preset="metric.md">
        {text}
      </Text>
      <Pressable style={s.button} onPress={toggle}>
        <Text style={s.label}>{recording ? "Arrêter" : "Démarrer"}</Text>
      </Pressable>
      {!recording && (
        <>
          <Pressable style={s.button} onPress={exportCsv}>
            <Text style={s.label}>Exporter en CSV</Text>
          </Pressable>
          <Pressable
            style={[s.button, { backgroundColor: "hsl(3, 71%, 41%)" }]}
            onPress={confirmReset}
          >
            <Text style={s.label}>Tout effacer</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: "center",
    padding: 16,
    gap: 12,
  },
  button: {
    padding: 24,
    borderRadius: 40,
    alignItems: "center",
    backgroundColor: "#0B57D0",
  },
  label: { color: "#fff", fontSize: 20, fontWeight: "700" },
});
