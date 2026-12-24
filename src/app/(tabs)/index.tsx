import { Text } from "@/components";
import { getPoints, getSession, resetAll, setValue } from "@/db";
import { computeStats, Stats } from "@/stats/compute";
import { currentIndex, loadResort } from "@/stats/ressort";
import { isTracking, startTracking, stopTracking } from "@/tasks/tracking";
import { exportCsv, pickCsv } from "@/utils/file";
import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";
const km = (m: number) => `${(m / 1000).toFixed(2)} km`;
const kmh = (v: number) => `${(v * 3.6).toFixed(1)} km/h`;
const time = (s: number) =>
  `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min`;

function format(st: Stats) {
  return [
    `Vitesse actuelle : ${kmh(st.currentSpeed)}`,
    `Vitesse max : ${kmh(st.vmax)} (${st.vmaxPiste || "-"})`,
    `Vitesse moyenne à ski : ${kmh(st.averageSkiSpeed)}`,
    `Piste / remontée : ${st.current}`,
    `Distance à ski : ${km(st.skiDistance)}`,
    `Distance en remontée : ${km(st.liftDistance)}`,
    `Distance totale : ${km(st.totalDistance)}`,
    `Durée totale : ${time(st.duration)}`,
    `Temps de ski : ${time(st.skiTime)}`,
    `Temps en remontée : ${time(st.liftTime)}`,
    `Temps d'arrêt : ${time(st.stopTime)}`,
    `Descentes : ${st.runs.length}`,
  ].join("\n");
}

function Table({
  title,
  head,
  rows,
}: {
  title: string;
  head: string[];
  rows: string[][];
}) {
  const line = (cells: string[], key: string | number) => (
    <View key={key} style={s.row}>
      {cells.map((c, i) => (
        <Text key={i} style={[s.cell, i === 1 && s.wide]}>
          {c}
        </Text>
      ))}
    </View>
  );

  return (
    <View>
      <Text>
        {title} ({rows.length})
      </Text>
      {line(head, "head")}
      {rows.map((r, i) => line(r, i))}
    </View>
  );
}

// Calcule les statistiques de la dernière session et les sauvegarde
async function computeLast(onStats: (st?: Stats) => void) {
  onStats(undefined);
  const session = getSession();
  if (!session) return "Aucune session";
  const points = getPoints(session.id);
  if (!points.length) return "En attente du GPS…";

  const last = points[points.length - 1];
  let warning = "";
  try {
    await loadResort(last.lat, last.lon);
  } catch {
    warning = "Pistes non téléchargées (réseau ?)\n\n";
  }
  const stats = computeStats(
    points,
    currentIndex(),
    session.started_at,
    session.ended_at ?? Date.now(),
  );
  setValue(`stats:${session.id}`, JSON.stringify(stats));
  onStats(stats);
  return warning + format(stats);
}

export default function Index() {
  const [recording, setRecording] = useState(false);
  const [text, setText] = useState("");
  const [stats, setStats] = useState<Stats>();

  const refresh = () => {
    computeLast(setStats)
      .then(setText)
      .catch((e) => setText(String(e)));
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

  function confirmReset() {
    Alert.alert("Tout effacer ?", "Toutes les sessions seront supprimées.", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Effacer",
        style: "destructive",
        onPress: () => {
          resetAll();
          refresh();
        },
      },
    ]);
  }

  const button = (label: string, onPress: () => void) => (
    <Pressable style={s.button} onPress={onPress}>
      <Text style={s.label}>{label}</Text>
    </Pressable>
  );

  return (
    <ScrollView contentContainerStyle={s.screen}>
      <Text>{text}</Text>
      {stats && (
        <>
          <Table
            title="Descentes"
            head={["N°", "Piste", "Distance", "vMax"]}
            rows={stats.runs.map((r, i) => [
              `${i + 1}`,
              r.pistes.join(", ") || "Hors piste",
              km(r.distance),
              kmh(r.vmax),
            ])}
          />
          <Table
            title="Remontées"
            head={["N°", "Nom"]}
            rows={stats.lifts.map((name, i) => [`${i + 1}`, name])}
          />
        </>
      )}
      {button(recording ? "Arrêter" : "Démarrer", toggle)}
      {!recording && button("Exporter en CSV", exportCsv)}
      {!recording && button("Importer un CSV", () => pickCsv(refresh))}
      {!recording && button("Tout effacer", confirmReset)}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { padding: 16, paddingTop: 48, gap: 12 },
  button: {
    padding: 16,
    borderRadius: 40,
    alignItems: "center",
    backgroundColor: "#0B57D0",
  },
  label: { color: "#fff", fontWeight: "700" },
  row: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#C4C7C5",
    paddingVertical: 6,
  },
  cell: { flex: 1 },
  wide: { flex: 3 },
});
