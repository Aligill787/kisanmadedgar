import { useColorScheme as useRNColorScheme } from 'react-native';
import { useSettings } from "../context/SettingsContext";

export function useColorScheme() {
  const settings = useSettings();

  if (settings && settings.loaded) {
    return settings.darkMode ? 'dark' : 'light';
  }

  return useRNColorScheme();
}
