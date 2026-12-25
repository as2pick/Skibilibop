import { getPoints, importCsv, lastSession } from "@/db";
import * as DocumentPicker from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Alert } from "react-native";
export async function exportCsv() {
    const s = lastSession();
    if (!s) return;
    const rows = getPoints(s.id).map((p) => Object.values(p).join(","));
    const file = new File(Paths.cache, `session-${s.id}.csv`);
    file.create({ overwrite: true });
    file.write(
        ["t,lat,lon,alt,speed,heading,accuracy,alt_accuracy", ...rows].join("\n")
    );
    await Sharing.shareAsync(file.uri, { mimeType: "text/csv" });
}

export async function pickCsv() {
    try {
        const res = await DocumentPicker.getDocumentAsync({
            type: "*/*",
            copyToCacheDirectory: true,
        });

        if (res.canceled) return;

        const csv = await new File(res.assets[0].uri).text();

        importCsv(csv);

        Alert.alert("Import réussi", "La session CSV a été importée.");
    } catch (e) {
        Alert.alert("Import impossible", String(e));
    }
}
