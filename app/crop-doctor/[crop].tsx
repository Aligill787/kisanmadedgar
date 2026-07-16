import type { Href } from "expo-router";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import FallbackImage from "../../components/FallbackImage";
import { useTranslation } from "../../context/LanguageContext";
import { useSettings } from "../../context/SettingsContext";
import { useThemeColor } from "../../hooks/use-theme-color";
import {
    cropSlugToName,
    isCropSlug,
    type CropName
} from "../../src/data/diseaseDatabase";
import { useDiseases } from "../hooks/useDiseases";

export default function CropDoctorDiseaseGridScreen() {
  const { crop: cropParam } = useLocalSearchParams<{ crop: string }>();
  const router = useRouter();
  const navigation = useNavigation();
  const { darkMode } = useSettings();
  const { t, language } = useTranslation();
  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const cardBg = darkMode ? "#1F1F1F" : "#FFFFFF";
  const cardBorder = darkMode ? "#333" : "#E0E0E0";
  const muted = darkMode ? "#A0A0A0" : "#666";

  const { diseases } = useDiseases();

  const cropSlug = String(cropParam || "").toLowerCase();
  const valid = isCropSlug(cropSlug);
  const cropName: CropName | null = valid ? cropSlugToName[cropSlug] : null;

  const list = useMemo(
    () => (cropName ? diseases.filter((d) => d.crop.toLowerCase() === cropName.toLowerCase()) : []),
    [cropName, diseases]
  );

  useLayoutEffect(() => {
    if (cropName) {
      const translatedTitle = (() => {
        if (language === "ur") {
          if (cropName === "Wheat") return "گندم";
          if (cropName === "Cotton") return "کپاس";
          if (cropName === "Rice") return "چاول";
        }
        return cropName;
      })();
      navigation.setOptions({
        title: translatedTitle,
      });
    }
  }, [cropName, navigation, language]);

  useEffect(() => {
    if (!valid) {
      router.replace("/crop-doctor");
    }
  }, [valid, router]);

  if (!cropName) {
    return (
      <View style={[styles.center, { backgroundColor }]}>
        <Text style={{ color: muted }}>Redirecting…</Text>
      </View>
    );
  }

  const isUrdu = language === "ur";

  return (
    <View style={[styles.root, { backgroundColor }]}>
      <SafeAreaView style={styles.safe} edges={["bottom"]}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <Text style={[styles.hint, { color: muted }, isUrdu && styles.urduText]}>
            {t("cropDoctorTapCardHint")}
          </Text>

          <View style={styles.grid}>
            {list.map((d) => {
              // Debug: Check if symptoms is undefined
              if (!d.symptoms || !Array.isArray(d.symptoms)) {
                console.error(`Disease ${d.id} has invalid symptoms:`, d.symptoms);
                return null; // Skip rendering this disease
              }
              const symptomsArr = isUrdu && d.symptomsUrdu && d.symptomsUrdu.length > 0
                ? d.symptomsUrdu
                : d.symptoms;
              const bullets = symptomsArr.slice(0, 3);
              return (
                <TouchableOpacity
                  key={d.id}
                  activeOpacity={0.88}
                  style={[
                    styles.card,
                    { backgroundColor: cardBg, borderColor: cardBorder },
                  ]}
                  onPress={() =>
                    router.push(
                      `/crop-doctor/${cropSlug}/${d.id}` as Href
                    )
                  }
                >
                  <FallbackImage
                    source={d.infectedImageUrl}
                    style={styles.cardImage}
                    contentFit="cover"
                  />
                  <View style={styles.cardBody}>
                    <Text style={[styles.nameEn, { color: textColor }, isUrdu && styles.urduText]}>
                      {isUrdu ? (d.nameUrdu || d.nameEnglish) : d.nameEnglish}
                    </Text>
                    {!isUrdu && d.nameUrdu ? (
                      <Text style={styles.nameUr}>
                        {d.nameUrdu}
                      </Text>
                    ) : null}
                    {bullets.map((b, i) => (
                      <View key={i} style={styles.bulletRow}>
                        <Text style={[styles.bullet, { color: muted }, isUrdu && styles.urduText]}>
                          • {b}
                        </Text>
                      </View>
                    ))}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 32 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  hint: { fontSize: 13, lineHeight: 19, marginBottom: 16, paddingHorizontal: 4 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 14 },
  card: {
    width: "48.5%",
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 3,
  },
  cardImage: { width: "100%", height: 96, backgroundColor: "#E8F5E9" },
  cardBody: { padding: 10 },
  nameEn: { fontSize: 12, fontWeight: "800", lineHeight: 16 },
  nameUr: {
    fontSize: 11,
    fontWeight: "700",
    color: "#2E7D32",
    marginTop: 2,
    marginBottom: 6,
  },
  bulletRow: { marginTop: 2 },
  bullet: { fontSize: 10, lineHeight: 14 },
  urduText: {
    textAlign: "right",
    writingDirection: "rtl",
    lineHeight: 16,
  },
});
