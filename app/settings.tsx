import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useRouter } from "expo-router";
import React from "react";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "../context/LanguageContext";
import { useSettings } from "../context/SettingsContext";
import { useThemeColor } from "../hooks/use-theme-color";

export default function SettingsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const {
    language,
    setLanguage,
    darkMode,
    setDarkMode,
    offlineMode,
    setOfflineMode,
    notifications,
    setNotifications,
  } = useSettings();

  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");

  const saveLanguage = async (lang: "en" | "ur") => {
    await setLanguage(lang);
    const langLabel = lang === "ur" ? t("langNameUrdu") : t("langNameEnglish");
    Alert.alert(t("alertLanguageTitle"), t("alertLanguageChanged", { lang: langLabel }));
  };

  const clearData = () => {
    Alert.alert(t("alertClearTitle"), t("alertClearBody"), [
      { text: t("alertClearCancel"), style: "cancel" },
      {
        text: t("alertClearConfirm"),
        style: "destructive",
        onPress: async () => {
          await AsyncStorage.clear();
          Alert.alert(t("alertDataClearedTitle"), t("alertDataClearedBody"));
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <Stack.Screen
        options={{
          title: t("titleSettings"),
          headerStyle: { backgroundColor: "#1B5E20" },
          headerTintColor: "#FBC02D",
        }}
      />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <LinearGradient
          colors={darkMode ? ["#0F1720", "#111827"] : ["#E8F5E9", "#FFFFFF"]}
          style={styles.headerCard}
        >
          <Text style={styles.title}>⚙️ {t("settingsHeaderTitle")}</Text>
          <Text style={styles.subtitle}>{t("settingsHeaderSub")}</Text>
        </LinearGradient>

        <View style={[styles.section, { backgroundColor: darkMode ? "#1E1E1E" : "#FFF" }]}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>
            {t("settingsLanguageSection")}
          </Text>
          <View style={styles.languageRow}>
            <TouchableOpacity
              style={[styles.langOption, language === "en" && styles.langOptionActive]}
              onPress={() => saveLanguage("en")}
            >
              <Text style={[styles.langText, language === "en" && styles.langTextActive]}>
                {t("settingsLangEnglish")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.langOption, language === "ur" && styles.langOptionActive]}
              onPress={() => saveLanguage("ur")}
            >
              <Text style={[styles.langText, language === "ur" && styles.langTextActive]}>
                {t("settingsLangUrdu")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: darkMode ? "#1E1E1E" : "#FFF" }]}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>{t("settingsPreferences")}</Text>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>{t("settingsOffline")}</Text>
            <Switch
              value={offlineMode}
              onValueChange={setOfflineMode}
              trackColor={{ false: "#ccc", true: "#1B5E20" }}
              thumbColor={offlineMode ? "#FBC02D" : "#f4f3f4"}
            />
          </View>
          <Text style={styles.settingHint}>{t("settingsOfflineHint")}</Text>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>{t("settingsDark")}</Text>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: "#ccc", true: "#1B5E20" }}
              thumbColor={darkMode ? "#FBC02D" : "#f4f3f4"}
            />
          </View>
          <Text style={styles.settingHint}>{t("settingsDarkHint")}</Text>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>{t("settingsNotifications")}</Text>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: "#ccc", true: "#1B5E20" }}
              thumbColor={notifications ? "#FBC02D" : "#f4f3f4"}
            />
          </View>
          <Text style={styles.settingHint}>{t("settingsNotificationsHint")}</Text>
        </View>

        <View style={[styles.section, { backgroundColor: darkMode ? "#1E1E1E" : "#FFF" }]}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>{t("settingsData")}</Text>
          <TouchableOpacity style={styles.dangerButton} onPress={clearData}>
            <Text style={styles.dangerButtonText}>{t("settingsClearData")}</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { backgroundColor: darkMode ? "#1E1E1E" : "#FFF" }]}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>{t("settingsAbout")}</Text>
          <View style={styles.infoCard}>
            <Text style={styles.appName}>{t("settingsAppName")}</Text>
            <Text style={styles.version}>{t("settingsVersion")}</Text>
            <Text style={styles.developer}>{t("settingsDeveloper")}</Text>
            <Text style={styles.copyright}>{t("settingsCopyright")}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>{t("settingsBack")}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },
  scrollContent: { padding: 20, paddingBottom: 40 },
  headerCard: { padding: 20, borderRadius: 20, marginBottom: 25, alignItems: "center" },
  title: { fontSize: 26, fontWeight: "900", color: "#1B5E20" },
  subtitle: { fontSize: 13, color: "#666", marginTop: 5 },
  section: { marginBottom: 25, backgroundColor: "#FFF", borderRadius: 16, padding: 16, elevation: 2 },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: "#333", marginBottom: 15 },
  languageRow: { flexDirection: "row", gap: 15 },
  langOption: {
    flex: 1,
    backgroundColor: "#F0F0F0",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  langOptionActive: { backgroundColor: "#1B5E20" },
  langText: { fontSize: 16, fontWeight: "600", color: "#333" },
  langTextActive: { color: "#FFF" },
  settingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  settingLabel: { fontSize: 16, fontWeight: "600", color: "#333" },
  settingHint: { fontSize: 12, color: "#888", marginBottom: 15, marginLeft: 4 },
  dangerButton: {
    backgroundColor: "#FFEBEE",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D32F2F",
  },
  dangerButtonText: { color: "#D32F2F", fontWeight: "bold", fontSize: 16 },
  infoCard: { alignItems: "center", paddingVertical: 10 },
  appName: { fontSize: 20, fontWeight: "900", color: "#1B5E20" },
  version: { fontSize: 14, color: "#666", marginTop: 4 },
  developer: { fontSize: 12, color: "#888", marginTop: 8, textAlign: "center" },
  copyright: { fontSize: 11, color: "#999", marginTop: 6 },
  backButton: {
    backgroundColor: "#E8F5E9",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  backButtonText: { color: "#1B5E20", fontWeight: "bold", fontSize: 16 },
});
