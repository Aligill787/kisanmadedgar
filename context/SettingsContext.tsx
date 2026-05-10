import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { StatusBar } from "react-native";

type Language = "en" | "ur";

type SettingsContextType = {
  language: Language;
  setLanguage: (value: Language) => Promise<void>;
  darkMode: boolean;
  setDarkMode: (value: boolean) => Promise<void>;
  offlineMode: boolean;
  setOfflineMode: (value: boolean) => Promise<void>;
  notifications: boolean;
  setNotifications: (value: boolean) => Promise<void>;
  loaded: boolean;
};

const SettingsContext = createContext<SettingsContextType>({
  language: "en",
  setLanguage: async () => {},
  darkMode: false,
  setDarkMode: async () => {},
  offlineMode: true,
  setOfflineMode: async () => {},
  notifications: true,
  setNotifications: async () => {},
  loaded: false,
});

async function persistSetting(key: string, value: string) {
  try {
    await AsyncStorage.setItem(key, value);
  } catch (error) {
    console.warn(`Unable to persist setting ${key}:`, error);
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [darkMode, setDarkModeState] = useState(false);
  const [offlineMode, setOfflineModeState] = useState(true);
  const [notifications, setNotificationsState] = useState(true);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    async function loadSettings() {
      try {
        const result = await AsyncStorage.multiGet([
          "app_language",
          "app_dark_mode",
          "app_offline_mode",
          "app_notifications",
        ]);

        const values = Object.fromEntries(result);

        setLanguageState(values.app_language === "ur" ? "ur" : "en");
        setDarkModeState(values.app_dark_mode === "true");
        setOfflineModeState(values.app_offline_mode === "false" ? false : true);
        setNotificationsState(values.app_notifications === "false" ? false : true);
      } catch (error) {
        console.warn("Failed to load app settings:", error);
      } finally {
        setLoaded(true);
      }
    }

    loadSettings();
  }, []);

  const setLanguage = async (value: Language) => {
    setLanguageState(value);
    await persistSetting("app_language", value);
  };

  const setDarkMode = async (value: boolean) => {
    setDarkModeState(value);
    await persistSetting("app_dark_mode", value ? "true" : "false");
  };

  const setOfflineMode = async (value: boolean) => {
    setOfflineModeState(value);
    await persistSetting("app_offline_mode", value ? "true" : "false");
  };

  const setNotifications = async (value: boolean) => {
    setNotificationsState(value);
    await persistSetting("app_notifications", value ? "true" : "false");
  };

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      darkMode,
      setDarkMode,
      offlineMode,
      setOfflineMode,
      notifications,
      setNotifications,
      loaded,
    }),
    [language, darkMode, offlineMode, notifications, loaded]
  );

  return (
    <SettingsContext.Provider value={value}>
      <StatusBar
        barStyle={darkMode ? "light-content" : "dark-content"}
        backgroundColor={darkMode ? "#121212" : "#1B5E20"}
      />
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
