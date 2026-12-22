import React, { createContext, useContext, useEffect, useState } from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { ThemeColors, ThemeMode } from "@/types/theme";
import { darkTheme, lightTheme } from "./colors";

type ThemeContextType = {
  mode: ThemeMode;
  colors: ThemeColors;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>("light");

  useEffect(() => {
    async function loadTheme() {
      try {
        const savedTheme = await AsyncStorage.getItem("app-theme");

        if (savedTheme === "light" || savedTheme === "dark") {
          setModeState(savedTheme);
        }
      } catch (error) {
        console.error("Error in theme loading :", error);
      }
    }

    loadTheme();
  }, []);

  const setMode = async (newMode: ThemeMode) => {
    setModeState(newMode);

    try {
      await AsyncStorage.setItem("app-theme", newMode);
    } catch (error) {
      console.error("Error in theme saving :", error);
    }
  };

  const toggleTheme = () => {
    setMode(mode === "light" ? "dark" : "light");
  };

  const colors = mode === "light" ? lightTheme : darkTheme;

  return (
    <ThemeContext.Provider value={{ mode, colors, setMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useAppTheme must be used in ThemeProvider");
  }

  return context;
}
