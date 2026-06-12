import { Stack, useRouter } from "expo-router";
import { collection, onSnapshot } from "firebase/firestore";
import React, { useEffect, useMemo, useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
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

const FALLBACK_CROPS: ListCrop[] = [
  { routeId: "r1", id: "r1", season: "rabi", emoji: "🌾", name: "Wheat" },
  { routeId: "r2", id: "r2", season: "rabi", emoji: "🌼", name: "Mustard" },
  { routeId: "r3", id: "r3", season: "rabi", emoji: "🌱", name: "Gram" },
  { routeId: "r4", id: "r4", season: "rabi", emoji: "🌾", name: "Barley" },
  { routeId: "k1", id: "k1", season: "kharif", emoji: "🍚", name: "Rice" },
  { routeId: "k2", id: "k2", season: "kharif", emoji: "🌿", name: "Cotton" },
  { routeId: "k3", id: "k3", season: "kharif", emoji: "🎋", name: "Sugarcane" },
  { routeId: "k4", id: "k4", season: "kharif", emoji: "🌽", name: "Maize" },
  { routeId: "k5", id: "k5", season: "kharif", emoji: "🥭", name: "Mango" },
];

export default function Disease() {
  const { t, language } = useTranslation();
  const router = useRouter();
  const [crops, setCrops] = useState<ListCrop[]>([]);
  const [loading, setLoading] = useState(true);

  // Urdu names map for the 9 fallback crops
  const urduNameMap: Record<string, string> = {
    r1: t("disCropWheat"),
    r2: t("disCropMustard"),
    r3: t("disCropGram"),
    r4: t("disCropBarley"),
    k1: t("disCropRice"),
    k2: t("disCropCotton"),
    k3: t("disCropSugarcane"),
    k4: t("disCropMaize"),
    k5: t("disCropMango"),
  };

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
            name: item.name || getFallbackName(rawId),
            season,
            emoji: item.emoji || defaultEmoji(rawId),
          };
        });
        setCrops(data);
        setLoading(false);
      },
      (error) => {
        console.warn("crops snapshot:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const allCrops = useMemo(() => (crops.length > 0 ? crops : FALLBACK_CROPS), [crops]);

  // Return display name based on language
  const getDisplayName = (crop: ListCrop): string => {
    if (language === "ur") {
      return urduNameMap[crop.id] ?? crop.name;
    }
    return crop.name;
  };

  const renderCropButton = (crop: ListCrop) => (
    <TouchableOpacity
      key={crop.routeId}
      style={[styles.cropButton, allCrops.length % 2 === 1 && crop === allCrops[allCrops.length - 1] ? styles.lastOddCard : null]}
      activeOpacity={0.85}
      onPress={() =>
        router.push({
          pathname: "/disease/[id]",
          params: {
            id: crop.routeId,
            cropName: crop.name,
            cropCode: crop.id,
          },
        })
      }
    >
      <Text style={styles.iconText}>{crop.emoji}</Text>
      <Text numberOfLines={2} style={styles.cropName}>
        {getDisplayName(crop)}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: t("titleDisease"),
          headerStyle: { backgroundColor: "#1B5E20" },
          headerTintColor: "#FBC02D",
        }}
      />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>{t("disLibTitle")}</Text>
          <Text style={styles.headerSub}>{t("disLibSub")}</Text>
        </View>

        {loading ? (
          <Text style={styles.loadingText}>{t("disLibLoading")}</Text>
        ) : (
          <View style={styles.gridWrap}>{allCrops.map(renderCropButton)}</View>
        )}

        {!loading && allCrops.length === 0 ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>{t("disLibNoCrops")}</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },
  scrollContent: { padding: 20, paddingBottom: 40 },
  headerInfo: { marginBottom: 20, borderLeftWidth: 4, borderLeftColor: "#1B5E20", paddingLeft: 14 },
  headerTitle: { fontSize: 24, fontWeight: "900", color: "#1B5E20" },
  headerSub: { fontSize: 13, color: "#666", marginTop: 3 },
  gridWrap: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 },
  loadingContainer: { justifyContent: "center", alignItems: "center", paddingVertical: 40 },
  loadingText: { fontSize: 14, color: "#666" },
  cropButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    width: "48%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#E8F5E9",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  lastOddCard: { marginLeft: "26%" },
  iconText: { fontSize: 36, marginBottom: 10 },
  cropName: { fontSize: 16, fontWeight: "800", color: "#1B5E20", textAlign: "center" },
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

function getFallbackName(id: string): string {
  const map: Record<CropId, string> = {
    r1: "Wheat",
    r2: "Mustard",
    r3: "Gram",
    r4: "Barley",
    k1: "Rice",
    k2: "Cotton",
    k3: "Sugarcane",
    k4: "Maize",
    k5: "Mango",
  };
  return map[id as CropId] || id;
}
