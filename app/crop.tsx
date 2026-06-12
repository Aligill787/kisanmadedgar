import { Stack, useRouter } from "expo-router";
import { collection, onSnapshot } from "firebase/firestore";
import React, { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { TranslationKey } from "../constants/translation";
import { useTranslation } from "../context/LanguageContext";
import { db } from "../firebase";

type CropId = "r1" | "r2" | "r3" | "r4" | "k1" | "k2" | "k3" | "k4" | "k5";
type Season = "rabi" | "kharif";

type CropDoc = {
  id?: string | number;
  name?: string;
  season?: Season;
  emoji?: string;
};

type ListCrop = {
  routeId: string;
  id: string;
  name: string;
  season: Season;
  emoji: string;
};

function cropKey(id: CropId, part: "name" | "time" | "water" | "fertilizer" | "diseases" | "yield" | "tip"): TranslationKey {
  return `crop_${id}_${part}` as TranslationKey;
}

export default function CropScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [remoteCrops, setRemoteCrops] = useState<ListCrop[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "crops"),
      (snap) => {
        const data = snap.docs.map((doc) => {
          const item = doc.data() as CropDoc;
          const rawId = String(item.id ?? doc.id);
          const season: Season = item.season === "kharif" ? "kharif" : "rabi";
          return {
            routeId: doc.id,
            id: rawId,
            season,
            emoji: item.emoji || defaultEmoji(rawId),
            name: item.name || getFallbackName(rawId, t),
          };
        });
        setRemoteCrops(data);
        setLoading(false);
      },
      (error) => {
        console.warn("crops snapshot error:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [t]);

  const localFallback = useMemo<ListCrop[]>(
    () => [
      { routeId: "r1", id: "r1", season: "rabi", emoji: "🌾", name: t(cropKey("r1", "name")) },
      { routeId: "r2", id: "r2", season: "rabi", emoji: "🌼", name: t(cropKey("r2", "name")) },
      { routeId: "r3", id: "r3", season: "rabi", emoji: "🌱", name: t(cropKey("r3", "name")) },
      { routeId: "r4", id: "r4", season: "rabi", emoji: "🌾", name: t(cropKey("r4", "name")) },
      { routeId: "k1", id: "k1", season: "kharif", emoji: "🍚", name: t(cropKey("k1", "name")) },
      { routeId: "k2", id: "k2", season: "kharif", emoji: "🌿", name: t(cropKey("k2", "name")) },
      { routeId: "k3", id: "k3", season: "kharif", emoji: "🎋", name: t(cropKey("k3", "name")) },
      { routeId: "k4", id: "k4", season: "kharif", emoji: "🌽", name: t(cropKey("k4", "name")) },
      { routeId: "k5", id: "k5", season: "kharif", emoji: "🥭", name: t(cropKey("k5", "name")) },
    ],
    [t]
  );

  const allCrops = remoteCrops.length > 0 ? remoteCrops : localFallback;
  const rabiCrops = allCrops.filter((x) => x.season === "rabi");
  const kharifCrops = allCrops.filter((x) => x.season === "kharif");

  const renderCropButton = (crop: ListCrop) => (
    <TouchableOpacity
      key={crop.routeId}
      activeOpacity={0.8}
      style={styles.cropButton}
      onPress={() => router.push(`/crop/${crop.routeId}`)}
    >
      <Text style={styles.iconText}>{crop.emoji}</Text>
      <Text style={styles.cropName}>{crop.name}</Text>
      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: t("titleCrop"),
          headerStyle: { backgroundColor: "#1B5E20" },
          headerTintColor: "#FBC02D",
        }}
      />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.headerInfo}>
          <Text style={styles.mainTitle}>🌾 {t("cropMainTitle")}</Text>
          <Text style={styles.subTitle}>{t("cropMainSub")}</Text>
        </View>

        <View style={styles.seasonSection}>
          <View style={styles.seasonHeader}>
            <Text style={styles.seasonTitle}>❄️ {t("cropRabiTitle")}</Text>
            <Text style={styles.seasonSub}>{t("cropRabiSub")}</Text>
          </View>
          {loading ? <Text style={styles.loadingText}>Loading crops...</Text> : rabiCrops.map(renderCropButton)}
        </View>

        <View style={styles.seasonSection}>
          <View style={styles.seasonHeader}>
            <Text style={styles.seasonTitle}>☀️ {t("cropKharifTitle")}</Text>
            <Text style={styles.seasonSub}>{t("cropKharifSub")}</Text>
          </View>
          {loading ? null : kharifCrops.map(renderCropButton)}
        </View>

        <View style={styles.footerNote}>
          <Text style={styles.footerText}>{t("cropFooter")}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },
  scrollContent: { padding: 20, paddingBottom: 40 },
  headerInfo: { marginBottom: 25, borderLeftWidth: 4, borderLeftColor: "#1B5E20", paddingLeft: 15 },
  mainTitle: { fontSize: 26, fontWeight: "900", color: "#1B5E20" },
  subTitle: { fontSize: 13, color: "#666", marginTop: 2 },

  seasonSection: { marginBottom: 30 },
  seasonHeader: { marginBottom: 15, paddingHorizontal: 5 },
  seasonTitle: { fontSize: 20, fontWeight: "800", color: "#1B5E20" },
  seasonSub: { fontSize: 12, color: "#888", marginTop: 2 },

  cropButton: {
    marginBottom: 12,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#E8F5E9",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  iconText: { fontSize: 22, marginRight: 10 },
  cropName: {
    flex: 1,
    fontSize: 16,
    fontWeight: "800",
    color: "#1B5E20",
  },
  arrow: {
    fontSize: 24,
    color: "#2E7D32",
    fontWeight: "700",
    marginLeft: 8,
  },
  footerNote: { marginTop: 10, alignItems: "center", opacity: 0.6 },
  footerText: { fontSize: 12, fontStyle: "italic", color: "#1B5E20" },
  loadingText: { fontSize: 14, color: "#666", paddingHorizontal: 8 },
});

function defaultEmoji(id: string): string {
  const map: Record<string, string> = {
    r1: "🌾",
    r2: "🌼",
    r3: "🌱",
    r4: "🌾",
    k1: "🍚",
    k2: "🌿",
    k3: "🎋",
    k4: "🌽",
    k5: "🥭",
  };
  return map[id] || "🌿";
}

function getFallbackName(id: string, t: (key: TranslationKey) => string): string {
  const validIds: CropId[] = ["r1", "r2", "r3", "r4", "k1", "k2", "k3", "k4", "k5"];
  if (validIds.includes(id as CropId)) {
    return t(cropKey(id as CropId, "name"));
  }
  return id;
}
