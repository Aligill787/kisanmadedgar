import { useRouter } from "expo-router";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import CachedImage from "../components/CachedImage";
import { CROP_DOCTOR_CROPS } from "../constants/cropDoctorData";
import { useTranslation } from "../context/LanguageContext";

export default function CropDoctor() {
  const router = useRouter();
  const { t, language } = useTranslation();
  const isUrdu = language === "ur";

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{t("titleCropDoctor")}</Text>
        <Text style={styles.subtitle}>{t("cropDoctorIntro")}</Text>

        <View style={styles.grid}>
          {CROP_DOCTOR_CROPS.map((crop) => (
            <TouchableOpacity
              key={crop.id}
              style={styles.card}
              activeOpacity={0.85}
              onPress={() => router.push(`/crop-doctor/${crop.id}`)}
            >
              <View style={styles.cropIconWrapper}>
                <Text style={styles.cropIcon}>{crop.emoji}</Text>
              </View>
              <Text style={styles.cardTitle}>{isUrdu ? crop.nameUr : crop.name}</Text>
              <Text style={styles.cardSubtitle}>{isUrdu ? crop.subtitleUr : crop.subtitle}</Text>
              <CachedImage
                source={{ uri: crop.healthyImage }}
                style={styles.cropImage}
                resizeMode="cover"
              />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 10,
    color: "#1B5E20",
  },
  subtitle: {
    color: "#4A4A4A",
    marginBottom: 20,
    lineHeight: 22,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  card: {
    width: "48%",
    backgroundColor: "#FFF",
    borderRadius: 18,
    padding: 14,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  cropIconWrapper: {
    width: 54,
    height: 54,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#E8F5E9",
    marginBottom: 12,
  },
  cropIcon: {
    fontSize: 26,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 6,
    color: "#1B5E20",
  },
  cardSubtitle: {
    color: "#616161",
    marginBottom: 12,
    fontSize: 13,
    lineHeight: 18,
  },
  cropImage: {
    width: "100%",
    height: 110,
    borderRadius: 14,
    backgroundColor: "#E0E0E0",
  },
});
