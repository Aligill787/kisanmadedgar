import type { Href } from "expo-router";
import { useRouter } from "expo-router";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSettings } from "../../context/SettingsContext";
import { useThemeColor } from "../../hooks/use-theme-color";
import {
  cropNameToSlug,
  cropUrdu,
  crops,
  type CropName,
} from "../../src/data/diseaseDatabase";

export default function CropDoctorSelectCropScreen() {
  const router = useRouter();
  const { darkMode } = useSettings();
  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const cardBg = darkMode ? "#1F1F1F" : "#FFFFFF";
  const cardBorder = darkMode ? "#333" : "#E8F5E9";

  const onSelect = (crop: CropName) => {
    router.push(`/crop-doctor/${cropNameToSlug[crop]}` as Href);
  };

  return (
    <View style={[styles.root, { backgroundColor }]}>
      <SafeAreaView style={styles.safe} edges={["bottom"]}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.hero}>
            <Text style={[styles.title, { color: textColor }]}>Crop Doctor</Text>
            <Text style={[styles.sub, { color: textColor }]}>
              Choose your crop — then pick a disease to see full treatment,
              chemicals, organic options, and where to buy inputs.
            </Text>
          </View>

          <View style={styles.grid}>
            {crops.map((crop) => (
              <TouchableOpacity
                key={crop}
                activeOpacity={0.85}
                style={[
                  styles.cropCard,
                  { backgroundColor: cardBg, borderColor: cardBorder },
                ]}
                onPress={() => onSelect(crop)}
              >
                <Text style={styles.emoji}>
                  {crop === "Wheat" ? "🌾" : crop === "Cotton" ? "🌿" : "🍚"}
                </Text>
                <Text style={[styles.cropEn, { color: textColor }]}>{crop}</Text>
                <Text style={styles.cropUr}>{cropUrdu[crop]}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  hero: { marginBottom: 24 },
  title: { fontSize: 28, fontWeight: "900", marginBottom: 8 },
  sub: { fontSize: 14, lineHeight: 21, opacity: 0.85 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  cropCard: {
    width: "100%",
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  emoji: { fontSize: 48, marginBottom: 12 },
  cropEn: { fontSize: 22, fontWeight: "800" },
  cropUr: { fontSize: 18, color: "#2E7D32", fontWeight: "700", marginTop: 6 },
});
