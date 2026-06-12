import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "../context/LanguageContext";
import { useSettings } from "../context/SettingsContext";
import { useThemeColor } from "../hooks/use-theme-color";
import { useAuth } from "../lib/AuthContext";

export default function Home() {
  const { t, language } = useTranslation();
  const { darkMode, setLanguage } = useSettings();
  const { isAuthenticated, isLoading, currentCnic, getProfileFromFirebase } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [profileName, setProfileName] = useState("");
  const [homeTemp, setHomeTemp] = useState<string>("--°C");
  const [homeWeatherEmoji, setHomeWeatherEmoji] = useState("🌤️");
  const router = useRouter();
  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const cardBackground = darkMode ? "#1F1F1F" : "#F8F9FA";
  const navBackground = darkMode ? "#141414" : "#FFFFFF";

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const url =
          "https://api.open-meteo.com/v1/forecast?latitude=30.1575&longitude=71.5249&current=temperature_2m,weather_code&timezone=auto";
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        const temp = Number(data?.current?.temperature_2m);
        const weatherCode = Number(data?.current?.weather_code ?? 0);
        if (!alive || Number.isNaN(temp)) return;
        setHomeTemp(`${Math.round(temp)}°C`);
        setHomeWeatherEmoji(weatherCodeToEmoji(weatherCode));
      } catch {
        if (!alive) return;
        setHomeTemp("--°C");
        setHomeWeatherEmoji("🌤️");
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const loadProfileName = useCallback(async () => {
    if (!currentCnic) {
      setProfileName("");
      return;
    }
    try {
      // First try to get from Firebase
      const firebaseProfile = await getProfileFromFirebase(currentCnic);
      if (firebaseProfile?.name) {
        setProfileName(firebaseProfile.name.trim());
        return;
      }

      // Fall back to AsyncStorage
      const raw = await AsyncStorage.getItem(`profile_${currentCnic}`);
      if (!raw) {
        setProfileName("");
        return;
      }
      const saved = JSON.parse(raw) as { name?: string };
      setProfileName(saved.name?.trim() || "");
    } catch {
      setProfileName("");
    }
  }, [currentCnic, getProfileFromFirebase]);

  useEffect(() => {
    void loadProfileName();
  }, [loadProfileName]);

  useFocusEffect(
    useCallback(() => {
      void loadProfileName();
    }, [loadProfileName])
  );

  if (isLoading || !isAuthenticated) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  const formatDate = () => {
    return currentTime.toLocaleDateString(language === "en" ? "en-US" : "ur-PK", {
      day: "numeric",
      month: "short",
    });
  };

  const navigateTo = (screen: string) => {
    const path = screen.startsWith("/") ? screen : `/${screen}`;
    router.push(path as any);
  };
  const toggleLanguage = () => setLanguage(language === "en" ? "ur" : "en");

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.headerWrapper}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.brandTitle}>
                Kisan<Text style={{ color: "#2E7D32" }}>Madedgar</Text>
              </Text>
              <View style={styles.locationRow}>
                <Text style={styles.locationIcon}>📍</Text>
                <Text style={styles.headerSub}>{t("homeLocation")}</Text>
              </View>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.profileBtn} onPress={() => navigateTo("profile")}>
                <Text style={{ fontSize: 18 }}>👤</Text>
              </TouchableOpacity>
              {profileName ? (
                <Text numberOfLines={1} style={styles.profileName}>
                  {profileName}
                </Text>
              ) : null}
            </View>
          </View>
          <View style={styles.languageRow}>
            <TouchableOpacity style={styles.langBtn} onPress={toggleLanguage}>
              <Text style={[styles.langBtnText, { color: textColor }]}>
                {language === "en" ? t("homeToggleToUr") : t("homeToggleToEn")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
          <View
            style={[
              styles.dashboardSummary,
              {
                backgroundColor: cardBackground,
                borderColor: darkMode ? "#2C2C2C" : "#F0F0F0",
              },
            ]}
          >
            <View style={styles.summaryItem}>
              <Text
                style={[styles.summaryLabel, { color: darkMode ? "#BBB" : "#999" }]}
              >
                {formatDate()}
              </Text>
              <Text style={[styles.summaryValue, { color: textColor }]}>
                {currentTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text
                style={[styles.summaryLabel, { color: darkMode ? "#BBB" : "#999" }]}
              >
                {t("homeCondition")}
              </Text>
              <Text style={[styles.summaryValue, { color: textColor }]}>
                {homeTemp} {homeWeatherEmoji}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.heroContainer}
            activeOpacity={0.9}
            onPress={() => navigateTo("camera")}
          >
            <LinearGradient
              colors={["#1B5E20", "#388E3C"]}
              style={styles.heroContent}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.heroLeft}>
                <View style={styles.proBadge}>
                  <Text style={styles.proBadgeText}>{t("homeHeroNew")}</Text>
                </View>
                <Text style={styles.heroHeading}>{t("homeHeroTitle")}</Text>
                <Text style={styles.heroSubHeading}>{t("homeHeroSub")}</Text>
                <View style={styles.heroBtn}>
                  <Text style={styles.heroBtnText}>{t("homeHeroBrowse")}</Text>
                </View>
              </View>
              <View style={styles.heroRight}>
                <View style={styles.scannerCircle}>
                  <Text style={{ fontSize: 40 }}>🔍</Text>
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.recommendationBanner}
            activeOpacity={0.9}
            onPress={() => navigateTo("crop-recommendation")}
          >
            <LinearGradient
              colors={["#1B5E20", "#43A047"]}
              style={styles.recommendationContent}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.recommendationTitle}>Crop Recommendation</Text>
              <Text style={styles.recommendationSubtitle}>
                Find the best crop for your soil report and upcoming season.
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <Text
            style={[
              styles.sectionTitle,
              { marginLeft: 25, marginTop: 10, marginBottom: 15, color: textColor },
            ]}
          >
            {t("homeFarmerServices")}
          </Text>
          <View style={styles.serviceGrid}>
            <TouchableOpacity style={styles.serviceItem} onPress={() => navigateTo("crop")}>
              <View style={[styles.serviceIcon, { backgroundColor: "#E8F5E9" }]}>
                <Text style={{ fontSize: 24 }}>📘</Text>
              </View>
              <Text style={styles.serviceLabel}>{t("homeServiceCrop")}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.serviceItem} onPress={() => navigateTo("weather")}>
              <View style={[styles.serviceIcon, { backgroundColor: "#E3F2FD" }]}>
                <Text style={{ fontSize: 24 }}>🌦️</Text>
              </View>
              <Text style={styles.serviceLabel}>{t("homeServiceWeather")}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.serviceItem} onPress={() => navigateTo("market")}>
              <View style={[styles.serviceIcon, { backgroundColor: "#F3E5F5" }]}>
                <Text style={{ fontSize: 24 }}>💰</Text>
              </View>
              <Text style={styles.serviceLabel}>{t("homeServiceMandi")}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.serviceItem} onPress={() => navigateTo("advice")}>
              <View style={[styles.serviceIcon, { backgroundColor: "#E8F5E9" }]}>
                <Text style={{ fontSize: 24 }}>🧪</Text>
              </View>
              <Text style={styles.serviceLabel}>{t("homeServiceAdvice")}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.serviceItem} onPress={() => navigateTo("crop-doctor")}>
              <View style={[styles.serviceIcon, { backgroundColor: "#FFEBEE" }]}>
                <Text style={{ fontSize: 24 }}>🦠</Text>
              </View>
              <Text style={styles.serviceLabel}>{t("homeServiceDisease")}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.serviceItem} onPress={() => navigateTo("soil")}>
              <View style={[styles.serviceIcon, { backgroundColor: "#FFF9C4" }]}>
                <Text style={{ fontSize: 24 }}>🧪</Text>
              </View>
              <Text style={styles.serviceLabel}>{t("homeServiceSoil")}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        <View style={[styles.navBar, { backgroundColor: navBackground }]}> 
          <TouchableOpacity style={styles.navItem} onPress={() => navigateTo("index")}> 
            <Text style={styles.navIconActive}>🏠</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => navigateTo("crop")}>
            <Text style={styles.navIcon}>🌾</Text>
          </TouchableOpacity>
          <View style={styles.fabPlaceholder}>
              <TouchableOpacity style={styles.fabBtn} onPress={() => navigateTo("camera")}> 
              <LinearGradient colors={["#FBC02D", "#FFA000"]} style={styles.fabGradient}>
                <Text style={{ fontSize: 26, color: "#1B5E20" }}>🌾</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.navItem} onPress={() => navigateTo("market")}>
            <Text style={styles.navIcon}>📊</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => navigateTo("settings")}>
            <Text style={styles.navIcon}>⚙️</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#FFFFFF" },
  loadingText: { fontSize: 16, color: "#666", fontWeight: "700" },
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  safeArea: { flex: 1 },
  headerWrapper: {
    paddingHorizontal: 25,
    paddingTop: Platform.OS === "android" ? 45 : 10,
    paddingBottom: 15,
    backgroundColor: "#FFFFFF",
  },
  headerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  brandTitle: { fontSize: 26, fontWeight: "900", color: "#1A1A1A", letterSpacing: -0.5 },
  locationRow: { flexDirection: "row", alignItems: "center", marginTop: 2 },
  locationIcon: { fontSize: 10, marginRight: 4 },
  headerSub: { fontSize: 12, color: "#888", fontWeight: "700" },
  headerActions: { flexDirection: "row", alignItems: "center", maxWidth: "45%" },
  languageRow: { alignItems: "flex-end", marginTop: 8 },
  langBtn: {
    backgroundColor: "#F0F0F0",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  langBtnText: { fontWeight: "800", fontSize: 12, color: "#2E7D32" },
  profileBtn: {
    width: 44,
    height: 44,
    backgroundColor: "#F5F5F5",
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  profileName: { marginLeft: 8, fontSize: 13, color: "#2E7D32", fontWeight: "800", maxWidth: 110 },
  dashboardSummary: {
    flexDirection: "row",
    marginHorizontal: 25,
    backgroundColor: "#F8F9FA",
    borderRadius: 20,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  summaryItem: { flex: 1, alignItems: "center" },
  summaryLabel: { fontSize: 10, color: "#999", fontWeight: "800", textTransform: "uppercase" },
  summaryValue: { fontSize: 15, fontWeight: "900", color: "#333", marginTop: 2 },
  summaryDivider: { width: 1, height: "100%", backgroundColor: "#E0E0E0" },
  heroContainer: {
    marginHorizontal: 25,
    height: 170,
    borderRadius: 28,
    overflow: "hidden",
    elevation: 12,
    shadowColor: "#1B5E20",
    shadowOpacity: 0.3,
    shadowRadius: 10,
    marginBottom: 25,
  },
  heroContent: { flex: 1, flexDirection: "row", padding: 25, alignItems: "center" },
  heroLeft: { flex: 1.5 },
  proBadge: {
    backgroundColor: "#FBC02D",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  proBadgeText: { color: "#1B5E20", fontSize: 10, fontWeight: "900" },
  heroHeading: { color: "#FFF", fontSize: 24, fontWeight: "900" },
  heroSubHeading: { color: "#E8F5E9", fontSize: 13, marginTop: 4, fontWeight: "500", opacity: 0.9 },
  heroBtn: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginTop: 15,
  },
  heroBtnText: { color: "#FFF", fontSize: 12, fontWeight: "800" },
  heroRight: { flex: 1, alignItems: "flex-end" },
  scannerCircle: {
    width: 85,
    height: 85,
    borderRadius: 42.5,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },

  sectionTitle: { fontSize: 19, fontWeight: "900", color: "#222" },
  recommendationBanner: {
    marginHorizontal: 25,
    borderRadius: 24,
    overflow: "hidden",
    marginBottom: 18,
    elevation: 8,
    shadowColor: "#1B5E20",
    shadowOpacity: 0.18,
    shadowRadius: 18,
  },
  recommendationContent: {
    padding: 20,
  },
  recommendationTitle: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "900",
    marginBottom: 6,
  },
  recommendationSubtitle: {
    color: "#E8F5E9",
    fontSize: 13,
    lineHeight: 18,
  },
  serviceGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-around",
    paddingHorizontal: 15,
  },
  serviceItem: {
    alignItems: "center",
    width: "30%",
    marginBottom: 0,
  },
  serviceIcon: {
    width: 62,
    height: 62,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.05,
  },
  serviceLabel: { fontSize: 12, fontWeight: "800", color: "#555", textAlign: "center" },
  navBar: {
    position: "absolute",
    bottom: 25,
    left: 20,
    right: 20,
    height: 75,
    backgroundColor: "#FFF",
    borderRadius: 30,
    flexDirection: "row",
    elevation: 25,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 15,
  },
  navItem: { flex: 1, justifyContent: "center", alignItems: "center" },
  navIcon: { fontSize: 22, opacity: 0.25 },
  navIconActive: { fontSize: 22 },
  fabPlaceholder: { width: 80, alignItems: "center" },
  fabBtn: {
    top: -35,
    width: 75,
    height: 75,
    borderRadius: 37.5,
    backgroundColor: "#FFF",
    padding: 6,
    elevation: 15,
  },
  fabGradient: { flex: 1, borderRadius: 32, justifyContent: "center", alignItems: "center" },
});

function weatherCodeToEmoji(code: number) {
  if (code === 0 || code === 1) return "☀️";
  if (code === 2) return "🌤️";
  if (code === 3) return "☁️";
  if ([45, 48].includes(code)) return "🌫️";
  if ([51, 53, 55, 56, 57].includes(code)) return "🌦️";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "🌧️";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️";
  if ([95, 96, 99].includes(code)) return "⛈️";
  return "🌤️";
}
