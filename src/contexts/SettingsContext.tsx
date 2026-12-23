import { ThemeMode } from "@/types/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export interface Settings {
  theme: ThemeMode;
}

const DEFAULT_SETTINGS: Settings = {
  theme: "system",
};

const STORAGE_KEY = "settings";

interface SettingsContextValue {
  settings: Settings;
  isReady: boolean;
  updateSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [isReady, setIsReady] = useState(false);
  const canSave = useRef(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) });
      })
      .catch((error) => {
        canSave.current = false;
        console.warn("Lecture des paramètres impossible", error);
      })
      .finally(() => setIsReady(true));
  }, []);

  useEffect(() => {
    if (!isReady || !canSave.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings)).catch((error) =>
      console.warn("Sauvegarde des paramètres impossible", error),
    );
  }, [settings, isReady]);

  const updateSetting = useCallback<SettingsContextValue["updateSetting"]>(
    (key, value) => setSettings((previous) => ({ ...previous, [key]: value })),
    [],
  );

  const contextValue = useMemo(
    () => ({ settings, isReady, updateSetting }),
    [settings, isReady, updateSetting],
  );

  return (
    <SettingsContext.Provider value={contextValue}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings doit être utilisé dans un SettingsProvider");
  }
  return context;
}
