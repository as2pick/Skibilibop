import React, { createContext, useContext, useEffect, useState } from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColorScheme } from "react-native";

import { ThemeColors } from "@/types/theme";
import { darkTheme, lightTheme } from "./colors";

type ThemePreference = "light" | "dark" | "system";
type ResolvedTheme = "light" | "dark";

type ThemeContextType = {
  mode: ThemePreference;
  resolvedMode: ResolvedTheme;
  colors: ThemeColors;
  setMode: (mode: ThemePreference) => Promise<void>;
  setFollowSystem: (enabled: boolean) => Promise<void>;
  setThemeMode: (mode: Exclude<ThemePreference, "system">) => Promise<void>;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemColorScheme = useColorScheme();

  const [mode, setModeState] = useState<ThemePreference>("system");

  useEffect(() => {
    async function loadTheme() {
      try {
        const savedTheme = await AsyncStorage.getItem("app-theme");

        if (
          savedTheme === "light" ||
          savedTheme === "dark" ||
          savedTheme === "system"
        ) {
          setModeState(savedTheme);
        }
      } catch (error) {
        console.error("Error loading theme:", error);
      }
    }

    loadTheme();
  }, []);

  const setMode = async (newMode: ThemePreference) => {
    setModeState(newMode);

    try {
      await AsyncStorage.setItem("app-theme", newMode);
    } catch (error) {
      console.error("Error saving theme:", error);
    }
  };

  const setFollowSystem = async (enabled: boolean) => {
    await setMode(enabled ? "system" : "light");
  };

  const setThemeMode = async (newMode: Exclude<ThemePreference, "system">) => {
    await setMode(newMode);
  };

  const toggleTheme = () => {
    const resolvedMode =
      mode === "system"
        ? systemColorScheme === "dark"
          ? "dark"
          : "light"
        : mode;

    setMode(resolvedMode === "light" ? "dark" : "light");
  };

  const resolvedMode: ResolvedTheme =
    mode === "system"
      ? systemColorScheme === "dark"
        ? "dark"
        : "light"
      : mode;

  const colors = resolvedMode === "dark" ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider
      value={{
        mode,
        resolvedMode,
        colors,
        setMode,
        setFollowSystem,
        setThemeMode,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useAppTheme must be used within ThemeProvider");
  }

  return context;
}
