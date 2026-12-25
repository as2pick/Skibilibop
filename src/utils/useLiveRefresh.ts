import { onChange } from "@/db";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef } from "react";
import { AppState } from "react-native";

// Rafraîchit un écran : nouveaux points, retour sur l'app ou l'onglet, et toutes les 5 s
export function useLiveRefresh(refresh: () => void) {
    const latest = useRef(refresh);
    useEffect(() => {
        latest.current = refresh;
    });

    useFocusEffect(
        useCallback(() => {
            const run = () => {
                if (AppState.currentState === "active") latest.current();
            };
            run();
            const unsubscribe = onChange(run);
            const app = AppState.addEventListener("change", run);
            const timer = setInterval(run, 5000);
            return () => {
                unsubscribe();
                app.remove();
                clearInterval(timer);
            };
        }, [])
    );
}
