// Add this as the FIRST line in your entry file
import { Buffer } from 'buffer';
import 'react-native-get-random-values';

global.Buffer = Buffer;

import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { LanguageProvider, useTranslation } from "../context/LanguageContext";
import { SettingsProvider } from "../context/SettingsContext";
import { AuthProvider } from "../lib/AuthContext";

function RootStack() {
  const { t } = useTranslation();
  return (
    <Stack
      initialRouteName="splash"
      screenOptions={{
        headerStyle: { backgroundColor: "#1B5E20" },
        headerTintColor: "#FBC02D",
        headerTitleStyle: { fontWeight: "900", fontSize: 20 },
        headerTitleAlign: "center",
        headerShadowVisible: false,
        animation: "fade_from_bottom",
      }}
    >
      <Stack.Screen name="splash" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="camera" options={{ title: t("titleCamera") }} />
      <Stack.Screen name="crop" options={{ title: t("titleCrop") }} />
      <Stack.Screen name="crop-doctor" options={{ headerShown: false }} />
      <Stack.Screen name="disease" options={{ title: t("titleDisease") }} />
      <Stack.Screen name="weather" options={{ title: t("titleWeather") }} />
      <Stack.Screen name="market" options={{ title: t("titleMarket") }} />
      <Stack.Screen name="advice" options={{ title: t("titleAdvice") }} />
      <Stack.Screen name="soil" options={{ title: t("titleSoil") }} />
      <Stack.Screen name="crop-recommendation" options={{ title: "Crop Recommendation" }} />
      <Stack.Screen name="settings" options={{ title: t("titleSettings") }} />
      <Stack.Screen name="profile" options={{ title: "Profile" }} />
      <Stack.Screen name="soil-scanner" options={{ title: t("titleSoilScanner") }} />
      <Stack.Screen name="modal" options={{ presentation: "modal", title: t("titleModal") }} />
    </Stack>
  );
}

export default function Layout() {
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <LanguageProvider>
          <AuthProvider>
            <RootStack />
          </AuthProvider>
        </LanguageProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
