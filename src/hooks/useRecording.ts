import { openSession } from "@/db";
import {
    isTracking,
    pauseTracking,
    startTracking,
    stopTracking,
} from "@/tasks/tracking";
import { useLiveRefresh } from "@/utils/useLiveRefresh";
import { useState } from "react";
import { Alert } from "react-native";

export type Status = "idle" | "recording" | "paused";

export function useRecording() {
    const [status, setStatus] = useState<Status>("idle");

    const sync = async () => {
        const tracking = await isTracking();
        setStatus(tracking ? "recording" : openSession() ? "paused" : "idle");
    };
    useLiveRefresh(sync);

    const run = async (action: () => Promise<unknown>) => {
        try {
            await action();
            await sync();
        } catch (e) {
            Alert.alert("Erreur", String(e));
        }
    };

    return {
        status,
        start: () =>
            run(async () => {
                if (!(await startTracking()))
                    Alert.alert(
                        "Autorisez la position « Toujours » pour enregistrer."
                    );
            }),
        pause: () => run(pauseTracking),
        stop: () =>
            Alert.alert(
                "Terminer la session ?",
                "Vous ne pourrez plus la reprendre.",
                [
                    { text: "Annuler", style: "cancel" },
                    { text: "Terminer", onPress: () => run(stopTracking) },
                ]
            ),
    };
}
