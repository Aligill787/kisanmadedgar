import { useLocalSearchParams } from "expo-router";
import {
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import CachedImage from "../../components/CachedImage";
import { CROP_DOCTOR_CROP_MAP } from "../../constants/cropDoctorData";
import { useTranslation } from "../../context/LanguageContext";

export default function CropDoctorDetail() {
  const params = useLocalSearchParams<{ id?: string }>();
  const { t, language } = useTranslation();
  const isUrdu = language === "ur";
  const crop = params.id ? CROP_DOCTOR_CROP_MAP[params.id] : undefined;

  if (!crop) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>{t("cropDoctorCropNotFound")}</Text>
        <Text style={styles.emptyText}>{t("cropDoctorSelectCropAgain")}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>{isUrdu ? crop.nameUr : crop.name}</Text>
      <Text style={styles.subtitle}>{isUrdu ? crop.overviewUr : crop.overview}</Text>

      <View style={styles.imageSection}>
        <View style={styles.imageCard}>
          <Text style={styles.imageLabel}>{t("cropDoctorHealthy")}</Text>
          <CachedImage source={{ uri: crop.healthyImage }} style={styles.cropImage} resizeMode="cover" />
        </View>
        <View style={styles.imageCard}>
          <Text style={styles.imageLabel}>{t("cropDoctorInfected")}</Text>
          <CachedImage source={{ uri: crop.unhealthyImage }} style={styles.cropImage} resizeMode="cover" />
        </View>
      </View>

      <Text style={styles.sectionTitle}>{t("cropDoctorCommonDiseases")}</Text>
      {crop.diseases.map((disease) => (
        <View key={disease.id} style={styles.diseaseCard}>
          <Text style={styles.diseaseName}>{isUrdu ? disease.nameUr : disease.name}</Text>
          <CachedImage source={{ uri: disease.image }} style={styles.diseaseImage} resizeMode="cover" />
          <View style={styles.diseaseMeta}>
            <Text style={styles.metaLabel}>{t("cropDoctorSeverity")}</Text>
            <Text style={styles.metaValue}>{disease.severity}</Text>
          </View>
          <Text style={styles.sectionHeading}>{t("cropDoctorSymptoms")}</Text>
          <Text style={styles.sectionText}>{isUrdu ? disease.symptomsUr : disease.symptoms}</Text>
          <Text style={styles.sectionHeading}>{t("cropDoctorWhatToLookFor")}</Text>
          <Text style={styles.sectionText}>{isUrdu ? disease.descriptionUr : disease.description}</Text>
          <Text style={styles.sectionHeading}>{t("cropDoctorLocalCureAdvice")}</Text>
          <Text style={styles.sectionText}>{isUrdu ? disease.cureUr : disease.cure}</Text>
        </View>
      ))}

      <View style={styles.noteBox}>
        <Text style={styles.noteTitle}>{t("cropDoctorFieldGuideTip")}</Text>
        <Text style={styles.noteText}>{t("cropDoctorFieldGuideText")}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#1B5E20",
    marginBottom: 8,
  },
  subtitle: {
    color: "#4A4A4A",
    marginBottom: 18,
    lineHeight: 22,
  },
  imageSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 20,
  },
  imageCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 12,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  imageLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#388E3C",
    marginBottom: 8,
  },
  cropImage: {
    width: "100%",
    height: 130,
    borderRadius: 14,
    backgroundColor: "#E0E0E0",
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 14,
    color: "#1B5E20",
  },
  diseaseCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  diseaseName: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 10,
    color: "#174B2F",
  },
  diseaseImage: {
    width: "100%",
    height: 150,
    borderRadius: 14,
    backgroundColor: "#E0E0E0",
    marginBottom: 12,
  },
  diseaseMeta: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  metaLabel: {
    fontWeight: "700",
    marginRight: 6,
    color: "#388E3C",
  },
  metaValue: {
    color: "#4A4A4A",
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: "700",
    marginTop: 10,
    marginBottom: 4,
    color: "#2E7D32",
  },
  sectionText: {
    color: "#4A4A4A",
    lineHeight: 20,
  },
  noteBox: {
    backgroundColor: "#FFF8E1",
    borderRadius: 18,
    padding: 16,
    marginTop: 10,
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 8,
    color: "#F57F17",
  },
  noteText: {
    color: "#5D4037",
    lineHeight: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#F8F9FA",
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 12,
    color: "#1B5E20",
  },
  emptyText: {
    color: "#4A4A4A",
    textAlign: "center",
    lineHeight: 22,
  },
});
