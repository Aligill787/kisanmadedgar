import { Stack, useLocalSearchParams } from "expo-router";
import React, { useMemo } from "react";
import { Image, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { useTranslation } from "../../context/LanguageContext";

type DiseaseEntry = {
  id: string;
  name: string;
  severity: string;
  symptoms: string;
  explanation: string;
  cure: string;
  market: string;
};

type CropDetails = {
  id: string;
  name: string;
  emoji: string;
  overview: string;
  healthyImage: string;
  unhealthyImage: string;
  diseases: DiseaseEntry[];
};

const CROP_DETAILS: Record<string, CropDetails> = {
  wheat: {
    id: "wheat",
    name: "Wheat",
    emoji: "🌾",
    overview: "Wheat is a core grain crop in Punjab. Select a disease to learn how to identify it and treat it using locally available solutions.",
    healthyImage: "https://upload.wikimedia.org/wikipedia/commons/8/81/Wheat_plot.jpg",
    unhealthyImage: "https://upload.wikimedia.org/wikipedia/commons/1/11/Stripe_rust_on_wheat_leaves.jpg",
    diseases: [
      {
        id: "yellow-rust",
        name: "Yellow Rust",
        severity: "High",
        symptoms: "Yellow-orange pustules appear on leaf surfaces. Leaves may curl and yield falls quickly.",
        explanation: "A fungal disease that spreads fast in cool, wet weather. It weakens the crop before harvest.",
        cure: "Use fungicides like Propiconazole or Tebuconazole available from Multan input dealers. Spray early morning and avoid spraying during rain.",
        market: "Multan markets stock quality fungicides. Ask for wheat rust control brands at local pesticide shops.",
      },
      {
        id: "leaf-rust",
        name: "Leaf Rust",
        severity: "Medium",
        symptoms: "Small orange-brown pustules form along leaf veins. Leaves turn brown and dry out.",
        explanation: "Leaf rust attacks the leaves and reduces photosynthesis, lowering grain quality.",
        cure: "Use recommended rust fungicide mixtures and rotate crops after harvest. Local Multan shops sell rust control sprays.",
        market: "Check local Multan agri stores for rust treatment products and follow label directions carefully.",
      },
    ],
  },
  cotton: {
    id: "cotton",
    name: "Cotton",
    emoji: "🌿",
    overview: "Cotton is a key cash crop. Pick a disease to read symptoms, treatment, and local market availability.",
    healthyImage: "https://upload.wikimedia.org/wikipedia/commons/8/84/Cotton_field.jpg",
    unhealthyImage: "https://upload.wikimedia.org/wikipedia/commons/e/e5/Cotton_leaf_curl_virus.jpg",
    diseases: [
      {
        id: "leaf-curl-virus",
        name: "Leaf Curl Virus",
        severity: "High",
        symptoms: "Leaves curl upward, become thick and discolored. Plant growth slows and bolls fail to form.",
        explanation: "A viral disease spread by whiteflies. It requires prevention through insect control and healthy planting material.",
        cure: "Spray approved insecticides such as Imidacloprid or Thiamethoxam from local Multan dealers. Remove infected plants quickly.",
        market: "Available in Multan pesticide markets. Buy whitefly control products and use clean seed.",
      },
      {
        id: "bollworm",
        name: "Bollworm",
        severity: "Medium",
        symptoms: "Holes appear in bolls and young bolls drop. Larvae may be found inside cotton bolls.",
        explanation: "Common insect pest in cotton fields during late season. Timely spray prevents heavy losses.",
        cure: "Use insecticides like Emamectin benzoate or Lambda-cyhalothrin, sold by local dealers in Multan.",
        market: "Multan mandi and agri stores offer bollworm control products for cotton growers.",
      },
    ],
  },
  maize: {
    id: "maize",
    name: "Maize",
    emoji: "🌽",
    overview: "Maize is widely grown for grain and fodder. Select a disease to learn treatment and available local cure products.",
    healthyImage: "https://upload.wikimedia.org/wikipedia/commons/0/0d/Maize_field.jpg",
    unhealthyImage: "https://upload.wikimedia.org/wikipedia/commons/2/25/Maize_leaf_blight.jpg",
    diseases: [
      {
        id: "leaf-blight",
        name: "Northern Corn Leaf Blight",
        severity: "Medium",
        symptoms: "Long gray-green lesions appear on leaves, which turn brown as the disease advances.",
        explanation: "A fungal disease that reduces leaf area and lowers grain yield, especially in humid conditions.",
        cure: "Apply fungicides like Azoxystrobin or Mancozeb available from regional agri shops.",
        market: "Punjab stores near Multan sell maize blight sprays. Choose products labeled for maize leaf blight.",
      },
      {
        id: "stem-borer",
        name: "Stem Borer",
        severity: "High",
        symptoms: "Plants show dead hearts, and larvae damage stems and tassels.",
        explanation: "A common maize pest. Early control is critical to protect plant health and yield.",
        cure: "Use insecticides such as Chlorantraniliprole or Thiamethoxam from local pesticide sellers.",
        market: "Multan pesticide market stocks maize stem borer control products for farmers.",
      },
    ],
  },
  rice: {
    id: "rice",
    name: "Rice",
    emoji: "🍚",
    overview: "Rice is sensitive to water and disease. Choose a condition to see symptoms and local treatment advice.",
    healthyImage: "https://upload.wikimedia.org/wikipedia/commons/0/0c/Rice_paddy_field.jpg",
    unhealthyImage: "https://upload.wikimedia.org/wikipedia/commons/4/4f/Rice_blast_disease.jpg",
    diseases: [
      {
        id: "blast",
        name: "Rice Blast",
        severity: "High",
        symptoms: "Spindle-shaped gray spots with brown borders appear on leaves and nodes.",
        explanation: "A fungal disease that spreads rapidly in humid weather, causing severe yield loss.",
        cure: "Spray Tricyclazole or Carbendazim bought from nearby Multan agri dealers. Use resistant varieties if possible.",
        market: "Rice blast control products are available in Punjab agricultural markets, including Multan.",
      },
      {
        id: "leaf-blight-rice",
        name: "Bacterial Leaf Blight",
        severity: "Medium",
        symptoms: "Leaves turn pale green then yellow, with white stripes and drying from tips.",
        explanation: "A bacterial disease that affects plant vigor. Clean water and seed help reduce risk.",
        cure: "Use copper-based bactericides and continue proper water management. Local Multan sellers stock these sprays.",
        market: "Available in local rice-growing districts; consult market dealers for rice-specific products.",
      },
    ],
  },
  sugarcane: {
    id: "sugarcane",
    name: "Sugarcane",
    emoji: "🎋",
    overview: "Sugarcane is an important cash crop. Learn about disease symptoms and the best local treatments.",
    healthyImage: "https://upload.wikimedia.org/wikipedia/commons/1/10/Sugarcane_field.jpg",
    unhealthyImage: "https://upload.wikimedia.org/wikipedia/commons/9/9a/Sugarcane_red_rot.jpg",
    diseases: [
      {
        id: "red-rot",
        name: "Red Rot",
        severity: "High",
        symptoms: "Stems show red rot inside and the crop wilts. Leaves become yellow and dry.",
        explanation: "A fungal stem disease that can destroy fields if untreated. Crop rotation helps prevent it.",
        cure: "Use fungicides such as Carbendazim and take advice from local extension officers in Multan.",
        market: "Sugarcane disease sprays are available in Multan agricultural markets.",
      },
      {
        id: "smut",
        name: "Smut",
        severity: "Medium",
        symptoms: "Black powdery sori appear on stems or tops, reducing stalk quality.",
        explanation: "A fungal disease spread through soil and seed. Remove infected shoots promptly.",
        cure: "Apply recommended fungicides and use healthy seed cane from authorized local sellers.",
        market: "Punjab and Multan sugarcane input shops carry smut control treatments.",
      },
    ],
  },
};

export default function DiseaseDetailScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const cropKey = normalizeText(String(id || ""));

  const crop = useMemo(() => CROP_DETAILS[cropKey] || null, [cropKey]);

  if (!crop) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ title: t("titleDisease") }} />
        <View style={styles.emptyContainer}>
          <Text style={styles.loadingText}>Crop details not found. Please select a crop from the list.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ title: crop.name }} />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.topSection}>
          <Text style={styles.cropTitle}>{crop.emoji} {crop.name}</Text>
          <Text style={styles.overviewText}>{crop.overview}</Text>
        </View>

        <View style={styles.previewRow}>
          <View style={styles.previewCard}>
            <Text style={styles.previewLabel}>Healthy Example</Text>
            <Image source={{ uri: crop.healthyImage }} style={styles.previewImage} resizeMode="cover" />
          </View>
          <View style={styles.previewCard}>
            <Text style={styles.previewLabel}>Unhealthy Example</Text>
            <Image source={{ uri: crop.unhealthyImage }} style={styles.previewImage} resizeMode="cover" />
          </View>
        </View>

        {crop.diseases.map((disease) => (
          <View key={disease.id} style={styles.card}>
            <Text style={styles.diseaseTitle}>{disease.name}</Text>
            <View style={styles.badgeRow}>
              <Text style={styles.severity}>{disease.severity}</Text>
              <Text style={styles.marketBadge}>Local Cure</Text>
            </View>

            <Text style={styles.sectionLabel}>What is this?</Text>
            <Text style={styles.sectionText}>{disease.explanation}</Text>

            <Text style={styles.sectionLabel}>Symptoms</Text>
            <Text style={styles.sectionText}>{disease.symptoms}</Text>

            <Text style={styles.sectionLabel}>Treatment</Text>
            <Text style={styles.sectionText}>{disease.cure}</Text>

            <Text style={styles.sectionLabel}>Local market availability</Text>
            <Text style={styles.sectionText}>{disease.market}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F0F2F0" },
  scrollContent: { padding: 16, paddingBottom: 30 },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  loadingText: { fontSize: 16, color: "#666", textAlign: "center" },
  topSection: { marginBottom: 16, padding: 14, backgroundColor: "#FFFFFF", borderRadius: 16, borderWidth: 1, borderColor: "#E8F5E9" },
  cropTitle: { fontSize: 24, fontWeight: "900", color: "#1B5E20" },
  overviewText: { fontSize: 14, color: "#444", marginTop: 10, lineHeight: 20 },
  previewRow: { flexDirection: "row", justifyContent: "space-between", gap: 12, marginBottom: 16 },
  previewCard: { flex: 1, backgroundColor: "#FFFFFF", borderRadius: 16, overflow: "hidden", borderWidth: 1, borderColor: "#E8F5E9" },
  previewLabel: { fontSize: 12, fontWeight: "900", color: "#2E7D32", padding: 10, backgroundColor: "#E8F5E9" },
  previewImage: { width: "100%", height: 140, backgroundColor: "#E8F5E9" },
  card: { marginBottom: 16, backgroundColor: "#FFFFFF", borderRadius: 18, padding: 16, borderWidth: 1, borderColor: "#E8F5E9" },
  diseaseTitle: { fontSize: 20, fontWeight: "900", color: "#1B5E20", marginBottom: 10 },
  badgeRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  severity: { fontSize: 12, fontWeight: "900", color: "#D84315", backgroundColor: "#FFEBEE", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  marketBadge: { fontSize: 12, fontWeight: "900", color: "#1B5E20", backgroundColor: "#E8F5E9", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  sectionLabel: { fontSize: 12, color: "#2E7D32", fontWeight: "900", marginTop: 10, marginBottom: 6 },
  sectionText: { fontSize: 14, color: "#333", lineHeight: 20 },
});

function normalizeText(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, "");
}
