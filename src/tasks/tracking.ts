import { closeSession, createSession, savePoints } from "@/db";
import * as Battery from "expo-battery";
import * as IntentLauncher from "expo-intent-launcher";
import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import { Alert, PermissionsAndroid } from "react-native";

const TASK = "ski-tracking";

TaskManager.defineTask<{ locations: Location.LocationObject[] }>(
    TASK,
    async ({ data, error }) => {
        if (error) return console.warn(error.message);
        savePoints(data.locations);
    }
);

export const isTracking = () => Location.hasStartedLocationUpdatesAsync(TASK);

async function askBatteryExemption() {
    if (!(await Battery.isBatteryOptimizationEnabledAsync())) return;
    Alert.alert(
        "Économie de batterie",
        "Pour éviter les coupures, mettez Skibilibop en « sans restriction ».",
        [
            { text: "Plus tard" },
            {
                text: "Ouvrir les réglages",
                onPress: () =>
                    IntentLauncher.startActivityAsync(
                        IntentLauncher.ActivityAction
                            .IGNORE_BATTERY_OPTIMIZATION_SETTINGS
                    ),
            },
        ]
    );
}

export async function startTracking() {
    const fg = await Location.requestForegroundPermissionsAsync();
    if (!fg.granted) return false;
    const bg = await Location.requestBackgroundPermissionsAsync();
    if (!bg.granted) return false;
    // Android 13+ : nécessaire pour voir la notification
    await PermissionsAndroid.request("android.permission.POST_NOTIFICATIONS");

    createSession();
    await Location.startLocationUpdatesAsync(TASK, {
        accuracy: Location.Accuracy.Highest,
        timeInterval: 1000, // au plus 1 point par seconde
        distanceInterval: 3, // rien à l'arrêt
        deferredUpdatesInterval: 10000, // écritures groupées
        foregroundService: {
            notificationTitle: "Session de ski en cours",
            notificationBody: "Votre trace est enregistrée.",
            killServiceOnDestroy: false,
        },
    });
    await askBatteryExemption();
    return true;
}

export async function stopTracking() {
    if (await isTracking()) await Location.stopLocationUpdatesAsync(TASK);
    closeSession();
}

export async function pauseTracking() {
    if (await isTracking()) await Location.stopLocationUpdatesAsync(TASK);
}
