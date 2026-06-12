import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";
import { collection, onSnapshot } from "firebase/firestore";
import React, { useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { TranslationKey } from "../constants/translation";
import { useTranslation } from "../context/LanguageContext";
import { db } from "../firebase";

type WeatherTipDoc = {
  id?: number;
  category?: string;
  icon?: string;
  points?: string[];
  color?: string;
};

const HEADER_COLORS = ["#BBDEFB", "#FFF9C4", "#F5F5F5", "#E8F5E9", "#FFECB3"];

type StaticSection = {
  id: number;
  categoryKey: TranslationKey;
  icon: string;
  pointKeys: TranslationKey[];
  color: string;
};

const STATIC_SECTIONS: StaticSection[] = [
  {
    id: 1,
    categoryKey: "weatherCat1",
    icon: "🌧️",
    pointKeys: ["weather11", "weather12", "weather13"],
    color: "#BBDEFB",
  },
  {
    id: 2,
    categoryKey: "weatherCat2",
    icon: "☀️",
    pointKeys: ["weather21", "weather22", "weather23"],
    color: "#FFF9C4",
  },
  {
    id: 3,
    categoryKey: "weatherCat3",
    icon: "💨",
    pointKeys: ["weather31", "weather32", "weather33"],
    color: "#F5F5F5",
  },
];

type LiveWeather = {
  city: string;
  temperatureC: number;
  apparentTemperatureC?: number;
  windKmh: number;
  windDirectionDeg?: number;
  windGustKmh?: number;
  humidity?: number;
  pressureHpa?: number;
  precipitationMm?: number;
  cloudCoverPct?: number;
  weatherCode: number;
  time?: string;
  hourly: HourlyPoint[];
  daily: DailyPoint[];
};

type HourlyPoint = {
  time: string;
  tempC: number;
  rainProb?: number;
  rainMm?: number;
  windKmh?: number;
  humidity?: number;
};

type DailyPoint = {
  date: string;
  code: number;
  maxC: number;
  minC: number;
  rainMm?: number;
  rainProbMax?: number;
  windMaxKmh?: number;
};

const MULTAN_LAT = 30.1575;
const MULTAN_LON = 71.5249;

export default function Weather() {
  const { t, language } = useTranslation();
  const [remote, setRemote] = useState<WeatherTipDoc[] | null>(null);
  const [loadingTips, setLoadingTips] = useState(true);
  const [mode, setMode] = useState<"advisory" | "live">("advisory");
  const [liveWeather, setLiveWeather] = useState<LiveWeather | null>(null);
  const [loadingLive, setLoadingLive] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [liveSource, setLiveSource] = useState<"default" | "gps">("default");
  const [liveSection, setLiveSection] = useState<"overview" | "hourly" | "daily" | "weekly" | "wind">(
    "overview"
  );

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "weather_tips"),
      (snap) => {
        const data = snap.docs.map((d) => d.data() as WeatherTipDoc);
        data.sort((a, b) => (a.id ?? 0) - (b.id ?? 0));
        const withPoints = data.filter((x) => Array.isArray(x.points) && x.points.length > 0);
        setRemote(withPoints);
        setLoadingTips(false);
      },
      (error) => {
        console.warn("weather_tips snapshot error:", error);
        setRemote([]);
        setLoadingTips(false);
      }
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (mode === "live") {
      void fetchLiveWeather();
    }
  }, [mode]);

  const useCloud = remote && remote.length > 0;

  const cloudSections = useMemo(() => {
    if (!useCloud || !remote) return [];
    return remote.map((tip, i) => ({
      id: tip.id ?? i,
      title: (tip.category ?? "").trim() || t("weatherTopTitle"),
      icon: tip.icon ?? "🌦️",
      points: tip.points ?? [],
      color: tip.color?.trim() || HEADER_COLORS[i % HEADER_COLORS.length],
    }));
  }, [remote, useCloud, t]);

  const fetchLiveWeather = async (opts?: { latitude?: number; longitude?: number; city?: string }) => {
    setLoadingLive(true);
    setLiveError(null);
    try {
      const latitude = typeof opts?.latitude === "number" ? opts.latitude : MULTAN_LAT;
      const longitude = typeof opts?.longitude === "number" ? opts.longitude : MULTAN_LON;
      const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}` +
        `&longitude=${longitude}` +
        "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl,precipitation,cloud_cover,weather_code" +
        "&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,wind_speed_10m,weather_code" +
        "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset" +
        "&forecast_days=8" +
        "&timezone=auto";

      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const current = data?.current;
      const hourly = data?.hourly;
      const daily = data?.daily;
      if (!current) throw new Error("No current weather data returned");

      const hourlyPoints: HourlyPoint[] = Array.isArray(hourly?.time)
        ? hourly.time.map((time: string, idx: number) => ({
            time,
            tempC: Number(hourly.temperature_2m?.[idx] ?? 0),
            rainProb:
              typeof hourly.precipitation_probability?.[idx] === "number"
                ? Number(hourly.precipitation_probability[idx])
                : undefined,
            rainMm:
              typeof hourly.precipitation?.[idx] === "number"
                ? Number(hourly.precipitation[idx])
                : undefined,
            windKmh:
              typeof hourly.wind_speed_10m?.[idx] === "number"
                ? Number(hourly.wind_speed_10m[idx])
                : undefined,
            humidity:
              typeof hourly.relative_humidity_2m?.[idx] === "number"
                ? Number(hourly.relative_humidity_2m[idx])
                : undefined,
          }))
        : [];

      const dailyPoints: DailyPoint[] = Array.isArray(daily?.time)
        ? daily.time.map((date: string, idx: number) => ({
            date,
            code: Number(daily.weather_code?.[idx] ?? 0),
            maxC: Number(daily.temperature_2m_max?.[idx] ?? 0),
            minC: Number(daily.temperature_2m_min?.[idx] ?? 0),
            rainMm:
              typeof daily.precipitation_sum?.[idx] === "number"
                ? Number(daily.precipitation_sum[idx])
                : undefined,
            rainProbMax:
              typeof daily.precipitation_probability_max?.[idx] === "number"
                ? Number(daily.precipitation_probability_max[idx])
                : undefined,
            windMaxKmh:
              typeof daily.wind_speed_10m_max?.[idx] === "number"
                ? Number(daily.wind_speed_10m_max[idx])
                : undefined,
          }))
        : [];

      const next24 = hourlyPoints.slice(0, 24);

      setLiveWeather({
        city: opts?.city || "Multan, Pakistan",
        temperatureC: Number(current.temperature_2m ?? 0),
        apparentTemperatureC:
          typeof current.apparent_temperature === "number"
            ? Number(current.apparent_temperature)
            : undefined,
        windKmh: Number(current.wind_speed_10m ?? 0),
        windDirectionDeg:
          typeof current.wind_direction_10m === "number"
            ? Number(current.wind_direction_10m)
            : undefined,
        windGustKmh:
          typeof current.wind_gusts_10m === "number" ? Number(current.wind_gusts_10m) : undefined,
        humidity:
          typeof current.relative_humidity_2m === "number"
            ? Number(current.relative_humidity_2m)
            : undefined,
        pressureHpa: typeof current.pressure_msl === "number" ? Number(current.pressure_msl) : undefined,
        precipitationMm:
          typeof current.precipitation === "number" ? Number(current.precipitation) : undefined,
        cloudCoverPct: typeof current.cloud_cover === "number" ? Number(current.cloud_cover) : undefined,
        weatherCode: Number(current.weather_code ?? 0),
        time: current.time,
        hourly: next24,
        daily: dailyPoints,
      });
    } catch (error) {
      console.warn("live weather fetch:", error);
      setLiveError(language === "ur" ? "لائیو موسم لوڈ نہیں ہو سکا۔" : "Unable to load live weather.");
    } finally {
      setLoadingLive(false);
    }
  };

  const fetchGpsWeather = async () => {
    try {
      setLoadingLive(true);
      setLiveError(null);
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        setLiveSource("default");
        setLiveError(
          language === "ur"
            ? "لوکیشن اجازت نہیں ملی۔ ملتان کا موسم دکھایا جا رہا ہے۔"
            : "Location permission denied. Showing Multan weather."
        );
        await fetchLiveWeather();
        return;
      }

      const currentPos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      let city = language === "ur" ? "موجودہ مقام" : "Current Location";
      try {
        const places = await Location.reverseGeocodeAsync({
          latitude: currentPos.coords.latitude,
          longitude: currentPos.coords.longitude,
        });
        if (places.length > 0) {
          const p = places[0];
          city = [p.city, p.region, p.country].filter(Boolean).join(", ") || city;
        }
      } catch (e) {
        console.warn("reverse geocode:", e);
      }

      setLiveSource("gps");
      await fetchLiveWeather({
        latitude: currentPos.coords.latitude,
        longitude: currentPos.coords.longitude,
        city,
      });
    } catch (error) {
      console.warn("gps weather fetch:", error);
      setLiveSource("default");
      setLiveError(language === "ur" ? "GPS موسم لوڈ نہیں ہو سکا۔" : "Unable to load GPS weather.");
      await fetchLiveWeather();
    }
  };

  const modeLabelAdvisory = language === "ur" ? "زرعی مشورہ" : "Advisory";
  const modeLabelLive = language === "ur" ? "لائیو موسم" : "Live Weather";
  const sectionOverview = language === "ur" ? "اوورویو" : "Overview";
  const sectionHourly = language === "ur" ? "گھنٹہ وار" : "Hourly";
  const sectionDaily = language === "ur" ? "روزانہ" : "Daily";
  const sectionWeekly = language === "ur" ? "ہفتہ وار" : "Weekly";
  const sectionWind = language === "ur" ? "ہوا" : "Wind";
  const liveUpdatedLabel = language === "ur" ? "آخری اپ ڈیٹ" : "Last updated";
  const refreshLabel = language === "ur" ? "ریفریش" : "Refresh";
  const gpsLabel = language === "ur" ? "GPS مقام استعمال کریں" : "Use GPS Location";

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={["#1E88E5", "#1565C0"]} style={styles.topCard}>
          <Text style={styles.topEmoji}>🌦️</Text>
          <Text style={styles.topTitle}>{t("weatherTopTitle")}</Text>
          <Text style={styles.topSub}>{t("weatherTopSub")}</Text>
        </LinearGradient>

        <View style={styles.modeSwitchWrap}>
          <TouchableOpacity
            style={[styles.modeButton, mode === "advisory" && styles.modeButtonActive]}
            onPress={() => setMode("advisory")}
            activeOpacity={0.85}
          >
            <Text style={[styles.modeButtonText, mode === "advisory" && styles.modeButtonTextActive]}>
              {modeLabelAdvisory}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeButton, mode === "live" && styles.modeButtonActive]}
            onPress={() => setMode("live")}
            activeOpacity={0.85}
          >
            <Text style={[styles.modeButtonText, mode === "live" && styles.modeButtonTextActive]}>
              {modeLabelLive}
            </Text>
          </TouchableOpacity>
        </View>

        {mode === "live" ? (
          <View style={styles.liveWrap}>
            <View style={styles.liveActionRow}>
              <TouchableOpacity
                style={styles.refreshBtn}
                onPress={() => (liveSource === "gps" ? fetchGpsWeather() : fetchLiveWeather())}
                activeOpacity={0.8}
              >
                <Text style={styles.refreshBtnText}>↻ {refreshLabel}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.gpsBtn} onPress={fetchGpsWeather} activeOpacity={0.8}>
                <Text style={styles.gpsBtnText}>📍 {gpsLabel}</Text>
              </TouchableOpacity>
            </View>

            {loadingLive ? (
              <View style={styles.loader}>
                <ActivityIndicator size="large" color="#1B5E20" />
              </View>
            ) : liveError ? (
              <View style={styles.liveCard}>
                <Text style={styles.liveError}>{liveError}</Text>
              </View>
            ) : liveWeather ? (
              <View>
                <View style={styles.liveCard}>
                  <Text style={styles.liveLocation}>📍 {liveWeather.city}</Text>
                  <Text style={styles.liveSourceText}>
                    {liveSource === "gps"
                      ? language === "ur"
                        ? "GPS پر مبنی لائیو موسم"
                        : "GPS-based live weather"
                      : language === "ur"
                        ? "پہلے سے طے شدہ مقام"
                        : "Default location"}
                  </Text>
                  <Text style={styles.liveTemp}>{Math.round(liveWeather.temperatureC)}°C</Text>
                  <Text style={styles.liveCondition}>{weatherCodeToText(liveWeather.weatherCode, language)}</Text>
                  {liveWeather.time ? (
                    <Text style={styles.liveTime}>
                      {liveUpdatedLabel}: {new Date(liveWeather.time).toLocaleString()}
                    </Text>
                  ) : null}
                </View>

                <View style={styles.sectionTabs}>
                  {[
                    { id: "overview", label: sectionOverview },
                    { id: "hourly", label: sectionHourly },
                    { id: "daily", label: sectionDaily },
                    { id: "weekly", label: sectionWeekly },
                    { id: "wind", label: sectionWind },
                  ].map((tab) => (
                    <TouchableOpacity
                      key={tab.id}
                      style={[styles.sectionTabBtn, liveSection === tab.id && styles.sectionTabBtnActive]}
                      onPress={() => setLiveSection(tab.id as typeof liveSection)}
                    >
                      <Text
                        style={[
                          styles.sectionTabText,
                          liveSection === tab.id && styles.sectionTabTextActive,
                        ]}
                      >
                        {tab.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {liveSection === "overview" ? (
                  <View style={styles.metricsGrid}>
                    <MetricCard
                      label={language === "ur" ? "محسوس درجہ حرارت" : "Feels like"}
                      value={
                        typeof liveWeather.apparentTemperatureC === "number"
                          ? `${Math.round(liveWeather.apparentTemperatureC)}°C`
                          : "-"
                      }
                    />
                    <MetricCard
                      label={language === "ur" ? "نمی" : "Humidity"}
                      value={typeof liveWeather.humidity === "number" ? `${liveWeather.humidity}%` : "-"}
                    />
                    <MetricCard
                      label={language === "ur" ? "بارش (ابھی)" : "Rain (now)"}
                      value={
                        typeof liveWeather.precipitationMm === "number"
                          ? `${liveWeather.precipitationMm.toFixed(1)} mm`
                          : "-"
                      }
                    />
                    <MetricCard
                      label={language === "ur" ? "بادل" : "Cloud cover"}
                      value={
                        typeof liveWeather.cloudCoverPct === "number"
                          ? `${liveWeather.cloudCoverPct}%`
                          : "-"
                      }
                    />
                    <MetricCard
                      label={language === "ur" ? "ہوا" : "Wind"}
                      value={`${liveWeather.windKmh.toFixed(1)} km/h`}
                    />
                    <MetricCard
                      label={language === "ur" ? "دباؤ" : "Pressure"}
                      value={
                        typeof liveWeather.pressureHpa === "number"
                          ? `${Math.round(liveWeather.pressureHpa)} hPa`
                          : "-"
                      }
                    />
                  </View>
                ) : null}

                {liveSection === "hourly" ? (
                  <View style={styles.sectionCard}>
                    <Text style={styles.sectionTitle}>
                      {language === "ur" ? "اگلے 24 گھنٹے" : "Next 24 Hours"}
                    </Text>
                    <FlatList
                      data={liveWeather.hourly}
                      keyExtractor={(item) => item.time}
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      renderItem={({ item }) => (
                        <View style={styles.hourCard}>
                          <Text style={styles.hourText}>{formatHour(item.time, language)}</Text>
                          <Text style={styles.hourTemp}>{Math.round(item.tempC)}°</Text>
                          <Text style={styles.hourMeta}>
                            🌧 {typeof item.rainProb === "number" ? `${item.rainProb}%` : "-"}
                          </Text>
                          <Text style={styles.hourMeta}>
                            💧 {typeof item.rainMm === "number" ? `${item.rainMm.toFixed(1)}mm` : "-"}
                          </Text>
                          <Text style={styles.hourMeta}>
                            💨 {typeof item.windKmh === "number" ? `${item.windKmh.toFixed(0)}km/h` : "-"}
                          </Text>
                        </View>
                      )}
                    />
                  </View>
                ) : null}

                {liveSection === "daily" ? (
                  <View style={styles.sectionCard}>
                    <Text style={styles.sectionTitle}>
                      {language === "ur" ? "روزانہ تفصیل" : "Daily Details"}
                    </Text>
                    {liveWeather.daily.slice(0, 3).map((day) => (
                      <DailyRow key={day.date} day={day} language={language} />
                    ))}
                  </View>
                ) : null}

                {liveSection === "weekly" ? (
                  <View style={styles.sectionCard}>
                    <Text style={styles.sectionTitle}>
                      {language === "ur" ? "7 دن کا خلاصہ" : "7 Day Summary"}
                    </Text>
                    {liveWeather.daily.slice(0, 7).map((day) => (
                      <DailyRow key={day.date} day={day} language={language} />
                    ))}
                  </View>
                ) : null}

                {liveSection === "wind" ? (
                  <View style={styles.sectionCard}>
                    <Text style={styles.sectionTitle}>
                      {language === "ur" ? "ہوا کی تفصیل" : "Wind Details"}
                    </Text>
                    <Text style={styles.windLine}>
                      {language === "ur" ? "رفتار" : "Speed"}: {liveWeather.windKmh.toFixed(1)} km/h
                    </Text>
                    <Text style={styles.windLine}>
                      {language === "ur" ? "سمت" : "Direction"}:{" "}
                      {typeof liveWeather.windDirectionDeg === "number"
                        ? `${liveWeather.windDirectionDeg}° (${windDirectionText(liveWeather.windDirectionDeg, language)})`
                        : "-"}
                    </Text>
                    <Text style={styles.windLine}>
                      {language === "ur" ? "زیادہ سے زیادہ جھونکا" : "Gust"}:{" "}
                      {typeof liveWeather.windGustKmh === "number"
                        ? `${liveWeather.windGustKmh.toFixed(1)} km/h`
                        : "-"}
                    </Text>
                    <Text style={styles.windHint}>
                      {language === "ur"
                        ? "مشورہ: اگر ہوا 25 km/h سے زیادہ ہو تو سپرے مؤخر کریں۔"
                        : "Tip: Delay spraying when wind is above 25 km/h."}
                    </Text>
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>
        ) : loadingTips ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color="#1B5E20" />
          </View>
        ) : useCloud ? (
          <View style={styles.listContainer}>
            {cloudSections.map((section) => (
              <View key={section.id} style={styles.categoryCard}>
                <View style={[styles.iconHeader, { backgroundColor: section.color }]}>
                  <Text style={styles.categoryIcon}>{section.icon}</Text>
                  <Text style={styles.categoryTitle}>{section.title}</Text>
                </View>
                <View style={styles.pointsBody}>
                  {section.points.map((point, idx) => (
                    <View key={idx} style={styles.pointRow}>
                      <Text style={styles.bullet}>•</Text>
                      <Text style={styles.pointText}>{point}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.listContainer}>
            {STATIC_SECTIONS.map((section) => (
              <View key={section.id} style={styles.categoryCard}>
                <View style={[styles.iconHeader, { backgroundColor: section.color }]}>
                  <Text style={styles.categoryIcon}>{section.icon}</Text>
                  <Text style={styles.categoryTitle}>{t(section.categoryKey)}</Text>
                </View>
                <View style={styles.pointsBody}>
                  {section.pointKeys.map((key) => (
                    <View key={key} style={styles.pointRow}>
                      <Text style={styles.bullet}>•</Text>
                      <Text style={styles.pointText}>{t(key)}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerText}>{t("weatherDisclaimer")}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F0F4F8" },
  scrollContent: { paddingBottom: 30 },
  loader: { paddingVertical: 40, alignItems: "center" },
  topCard: {
    padding: 30,
    alignItems: "center",
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    marginBottom: 20,
    elevation: 10,
  },
  topEmoji: { fontSize: 50, marginBottom: 10 },
  topTitle: { fontSize: 26, fontWeight: "900", color: "#FFF" },
  topSub: { fontSize: 13, color: "rgba(255,255,255,0.8)", marginTop: 5, fontWeight: "600" },
  modeSwitchWrap: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginBottom: 15,
    backgroundColor: "#E3F2FD",
    borderRadius: 12,
    padding: 4,
  },
  modeButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 8,
  },
  modeButtonActive: {
    backgroundColor: "#1565C0",
  },
  modeButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1565C0",
  },
  modeButtonTextActive: {
    color: "#FFFFFF",
  },

  liveWrap: { paddingHorizontal: 20, marginBottom: 6 },
  liveActionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  refreshBtn: {
    backgroundColor: "#E8F5E9",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 8,
  },
  refreshBtnText: { fontSize: 12, fontWeight: "800", color: "#1B5E20" },
  gpsBtn: {
    backgroundColor: "#E3F2FD",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 8,
  },
  gpsBtnText: { fontSize: 12, fontWeight: "800", color: "#1565C0" },
  liveCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  liveLocation: { fontSize: 14, color: "#2E7D32", fontWeight: "700" },
  liveSourceText: { fontSize: 11, color: "#777", marginTop: 4 },
  liveTemp: { fontSize: 48, fontWeight: "900", color: "#1565C0", marginTop: 4 },
  liveCondition: { fontSize: 16, color: "#333", fontWeight: "700", marginTop: 2 },
  liveMeta: { fontSize: 13, color: "#666", marginTop: 8 },
  liveTime: { fontSize: 12, color: "#888", marginTop: 10 },
  liveError: { fontSize: 14, color: "#C62828", fontWeight: "700", textAlign: "center" },
  sectionTabs: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12, marginBottom: 8 },
  sectionTabBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "#E3F2FD",
  },
  sectionTabBtnActive: {
    backgroundColor: "#1565C0",
  },
  sectionTabText: { fontSize: 12, color: "#1565C0", fontWeight: "700" },
  sectionTabTextActive: { color: "#FFFFFF" },
  metricsGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginTop: 6 },
  metricCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E3F2FD",
    padding: 12,
    marginBottom: 10,
  },
  metricLabel: { fontSize: 12, color: "#777", marginBottom: 4 },
  metricValue: { fontSize: 18, fontWeight: "800", color: "#1B5E20" },
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E3F2FD",
    padding: 12,
    marginTop: 6,
  },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: "#1B5E20", marginBottom: 10 },
  hourCard: {
    width: 110,
    backgroundColor: "#F8FBFF",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#DCEBFA",
    padding: 10,
    marginRight: 8,
  },
  hourText: { fontSize: 12, color: "#666", fontWeight: "700" },
  hourTemp: { fontSize: 24, color: "#1565C0", fontWeight: "900", marginTop: 4 },
  hourMeta: { fontSize: 11, color: "#555", marginTop: 4 },
  dailyRow: {
    backgroundColor: "#F8FBFF",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#DCEBFA",
    padding: 10,
    marginBottom: 8,
  },
  dailyTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  dailyDay: { fontSize: 14, fontWeight: "800", color: "#333" },
  dailyCond: { fontSize: 12, color: "#666", marginTop: 4 },
  dailyMeta: { fontSize: 12, color: "#444", marginTop: 5 },
  windLine: { fontSize: 14, color: "#333", marginBottom: 8 },
  windHint: { fontSize: 12, color: "#1B5E20", fontStyle: "italic", marginTop: 6 },

  listContainer: { paddingHorizontal: 20 },
  categoryCard: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    marginBottom: 20,
    overflow: "hidden",
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  iconHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
  },
  categoryIcon: { fontSize: 24, marginRight: 12 },
  categoryTitle: { fontSize: 18, fontWeight: "800", color: "#333", flex: 1 },

  pointsBody: { padding: 15 },
  pointRow: { flexDirection: "row", marginBottom: 12, paddingRight: 10 },
  bullet: { fontSize: 18, color: "#1B5E20", fontWeight: "bold", marginRight: 10, marginTop: -2 },
  pointText: { fontSize: 14, color: "#444", lineHeight: 20, fontWeight: "500", flex: 1 },

  disclaimer: { padding: 20, alignItems: "center" },
  disclaimerText: { fontSize: 12, color: "#999", textAlign: "center", fontStyle: "italic" },
});

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
    </View>
  );
}

function DailyRow({ day, language }: { day: DailyPoint; language: "en" | "ur" }) {
  return (
    <View style={styles.dailyRow}>
      <View style={styles.dailyTop}>
        <Text style={styles.dailyDay}>{formatDay(day.date, language)}</Text>
        <Text style={styles.dailyDay}>
          {Math.round(day.maxC)}° / {Math.round(day.minC)}°
        </Text>
      </View>
      <Text style={styles.dailyCond}>{weatherCodeToText(day.code, language)}</Text>
      <Text style={styles.dailyMeta}>
        🌧 {typeof day.rainMm === "number" ? `${day.rainMm.toFixed(1)} mm` : "-"}   •   ☔{" "}
        {typeof day.rainProbMax === "number" ? `${day.rainProbMax}%` : "-"}   •   💨{" "}
        {typeof day.windMaxKmh === "number" ? `${day.windMaxKmh.toFixed(0)} km/h` : "-"}
      </Text>
    </View>
  );
}

function formatHour(time: string, language: "en" | "ur"): string {
  const locale = language === "ur" ? "ur-PK" : "en-US";
  return new Date(time).toLocaleTimeString(locale, { hour: "numeric" });
}

function formatDay(date: string, language: "en" | "ur"): string {
  const locale = language === "ur" ? "ur-PK" : "en-US";
  return new Date(date).toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short" });
}

function weatherCodeToText(code: number, language: "en" | "ur"): string {
  const enMap: Record<number, string> = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Light freezing drizzle",
    57: "Dense freezing drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Light freezing rain",
    67: "Heavy freezing rain",
    71: "Slight snow fall",
    73: "Moderate snow fall",
    75: "Heavy snow fall",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
  };

  const urMap: Record<number, string> = {
    0: "صاف موسم",
    1: "زیادہ تر صاف",
    2: "جزوی ابر آلود",
    3: "مکمل ابر آلود",
    45: "دھند",
    48: "برفانی دھند",
    51: "ہلکی بوندا باندی",
    53: "درمیانی بوندا باندی",
    55: "تیز بوندا باندی",
    61: "ہلکی بارش",
    63: "درمیانی بارش",
    65: "تیز بارش",
    71: "ہلکی برف باری",
    73: "درمیانی برف باری",
    75: "تیز برف باری",
    80: "ہلکی بارش کی جھڑیاں",
    81: "درمیانی بارش کی جھڑیاں",
    82: "شدید بارش کی جھڑیاں",
    95: "گرج چمک",
    96: "اولوں کے ساتھ گرج چمک",
    99: "شدید اولوں کے ساتھ گرج چمک",
  };

  if (language === "ur") return urMap[code] || "موسم کی معلومات دستیاب نہیں";
  return enMap[code] || "Weather details unavailable";
}

function windDirectionText(deg: number, language: "en" | "ur"): string {
  const dirsEn = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const dirsUr = ["شمال", "شمال مشرق", "مشرق", "جنوب مشرق", "جنوب", "جنوب مغرب", "مغرب", "شمال مغرب"];
  const idx = Math.round(deg / 45) % 8;
  return language === "ur" ? dirsUr[idx] : dirsEn[idx];
}
