import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type CropKey = "wheat" | "rice" | "cotton" | "maize" | "sugarcane";
type Season = "Rabi" | "Kharif" | "Perennial";

type CropConfig = {
  label: string;
  optN: number;
  optP: number;
  optK: number;
  optZn: number;
  optOM: number;
  season: Season;
  pricePerMaund: number;
  seedCost: number;
  yieldFormula: (nitrogen: number) => number;
};

type Recommendation = {
  crop: string;
  matchPercentage: number;
  expectedYieldPerAcre: number;
  expectedYieldTotal: number;
  expectedRevenuePerAcre: number;
  expectedRevenueTotal: number;
  profitPerAcre: number;
  profitTotal: number;
  costPerAcre: number;
  costTotal: number;
  reason: string;
  season: string;
};

// Latest Market Data (2026)
const CROP_CONFIG: Record<CropKey, CropConfig> = {
  wheat: {
    label: "Wheat",
    optN: 25,
    optP: 14,
    optK: 150,
    optZn: 1.5,
    optOM: 0.8,
    season: "Rabi",
    pricePerMaund: 3500,
    seedCost: 8000,
    yieldFormula: (n) => Math.min(55, 35 + (n / 50) * 5),
  },
  rice: {
    label: "Rice",
    optN: 20,
    optP: 12,
    optK: 120,
    optZn: 1.5,
    optOM: 0.8,
    season: "Kharif",
    pricePerMaund: 2800,
    seedCost: 6000,
    yieldFormula: (n) => Math.min(65, 40 + (n / 50) * 4),
  },
  cotton: {
    label: "Cotton",
    optN: 22,
    optP: 15,
    optK: 180,
    optZn: 1.5,
    optOM: 0.8,
    season: "Kharif",
    pricePerMaund: 8500,
    seedCost: 12000,
    yieldFormula: (n) => Math.min(30, 18 + (n / 50) * 3),
  },
  maize: {
    label: "Maize",
    optN: 25,
    optP: 13,
    optK: 130,
    optZn: 1.5,
    optOM: 0.8,
    season: "Kharif",
    pricePerMaund: 3200,
    seedCost: 5500,
    yieldFormula: (n) => Math.min(85, 55 + (n / 50) * 5),
  },
  sugarcane: {
    label: "Sugarcane",
    optN: 18,
    optP: 10,
    optK: 100,
    optZn: 1.5,
    optOM: 0.8,
    season: "Perennial",
    pricePerMaund: 900,
    seedCost: 25000,
    yieldFormula: (n) => Math.min(140, 90 + (n / 50) * 10),
  },
};

// Fertilizer Prices 2026 (Per 50kg Bag)
const FERTILIZER_PRICES = {
  urea: 4450,
  dap: 14450,
  sop: 11800,
};

// Standard NPK application recommendations (bags per acre)
const FERTILIZER_REQUIREMENTS: Record<CropKey, { urea: number; dap: number; sop: number }> = {
  wheat: { urea: 2.5, dap: 1.5, sop: 0.5 },
  rice: { urea: 2.0, dap: 1.0, sop: 0.5 },
  cotton: { urea: 3.0, dap: 2.0, sop: 1.0 },
  maize: { urea: 2.5, dap: 1.5, sop: 0.5 },
  sugarcane: { urea: 4.0, dap: 2.5, sop: 2.0 },
};

function round(value: number, decimals = 0): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function calculateTotalCostPerAcre(cropKey: CropKey): number {
  const req = FERTILIZER_REQUIREMENTS[cropKey];

  // Fertilizer costs based on official PBS 2026 rates
  const ureaCostPerBag = 4450;
  const dapCostPerBag = 14450;
  const sopCostPerBag = 11800;

  const fertilizerCost = (req.urea * ureaCostPerBag) +
                         (req.dap * dapCostPerBag) +
                         (req.sop * sopCostPerBag);

  // Land preparation (ploughing + rotavator + leveling)
  const landPrepCost = 9000;

  // Irrigation (diesel/electric mix)
  const irrigationCost = 15000;

  // Labor (sowing to harvesting)
  const laborCost = 18000;

  // Harvesting (combine harvester rental)
  const harvestingCost = 7000;

  // Miscellaneous (pesticides, transport)
  const miscCost = 5000;

  // Seed cost varies by crop (already in CROP_CONFIG)
  const seedCost = CROP_CONFIG[cropKey].seedCost;

  const total = landPrepCost + seedCost + fertilizerCost + irrigationCost + laborCost + harvestingCost + miscCost;

  return total;
}

function calculateProfit(yieldMaunds: number, pricePerMaund: number, costPerAcre: number): number {
  return (yieldMaunds * pricePerMaund) - costPerAcre;
}

export default function CropRecommendation() {
  const router = useRouter();

  // Input states - ALL START EMPTY
  const [nitrogen, setNitrogen] = useState("");
  const [phosphorus, setPhosphorus] = useState("");
  const [potassium, setPotassium] = useState("");
  const [zinc, setZinc] = useState("");
  const [organicMatter, setOrganicMatter] = useState("");
  const [acres, setAcres] = useState("");

  // Season selection state
  const [selectedSeason, setSelectedSeason] = useState<Season>("Rabi");

  // Results state
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [error, setError] = useState("");
  const [hasCalculated, setHasCalculated] = useState(false);

  // Calculate recommendations when button is clicked
  const handleRecommend = () => {
    setError("");

    const n = Number(nitrogen);
    const p = Number(phosphorus);
    const k = Number(potassium);
    const zn = Number(zinc);
    const om = Number(organicMatter);
    const totalAcres = Number(acres);

    // Validation
    if (isNaN(n) || n <= 0) {
      setError("Please enter valid Nitrogen (N) value");
      return;
    }
    if (isNaN(p) || p <= 0) {
      setError("Please enter valid Phosphorus (P) value");
      return;
    }
    if (isNaN(k) || k <= 0) {
      setError("Please enter valid Potassium (K) value");
      return;
    }
    if (isNaN(totalAcres) || totalAcres <= 0) {
      setError("Please enter valid land area in acres");
      return;
    }

    // Calculate scores for all crops based on selected season
    const cropScores = Object.entries(CROP_CONFIG).map(([key, config]) => {
      // Individual nutrient scores (0 to 1)
      const scoreN = Math.min(1, n / config.optN);
      const scoreP = Math.min(1, p / config.optP);
      const scoreK = Math.min(1, k / config.optK);
      const scoreZn = isNaN(zn) || zn <= 0 ? 0.5 : Math.min(1, zn / config.optZn);
      const scoreOM = isNaN(om) || om <= 0 ? 0.5 : Math.min(1, om / config.optOM);

      // Weighted average (N and P are most important)
      let nutrientScore = (scoreN * 0.35) + (scoreP * 0.25) + (scoreK * 0.2) + (scoreZn * 0.1) + (scoreOM * 0.1);

      // Season filter - If crop season doesn't match selected season, reduce score significantly
      let seasonMultiplier = 1.0;
      if (config.season === "Perennial") {
        seasonMultiplier = 1.0;
      } else if (config.season === selectedSeason) {
        seasonMultiplier = 1.0; // No boost, just no penalty
      } else {
        seasonMultiplier = 0.5; // 50% penalty for off-season crops
      }

      // Apply season multiplier
      let matchPercentage = round(Math.max(0, Math.min(100, nutrientScore * 100 * seasonMultiplier)));

      const expectedYield = round(config.yieldFormula(n), 1);
      const costPerAcre = calculateTotalCostPerAcre(key as CropKey);
      const profitPerAcre = calculateProfit(expectedYield, config.pricePerMaund, costPerAcre);

      // Build reason message
      const deficiencies: string[] = [];
      if (n < config.optN) deficiencies.push(`Nitrogen (${n} < ${config.optN})`);
      if (p < config.optP) deficiencies.push(`Phosphorus (${p} < ${config.optP})`);
      if (k < config.optK) deficiencies.push(`Potassium (${k} < ${config.optK})`);
      if (!isNaN(zn) && zn > 0 && zn < config.optZn) deficiencies.push(`Zinc (${zn} < ${config.optZn})`);
      if (!isNaN(om) && om > 0 && om < config.optOM) deficiencies.push(`Organic Matter (${om} < ${config.optOM}%)`);

      let reason = "";
      if (deficiencies.length === 0) {
        reason = `Soil nutrients are perfectly balanced for ${config.label}. `;
      } else {
        reason = `Soil analysis shows ${deficiencies.join(", ")}. `;
      }

      // Add season note if off-season
      if (config.season !== "Perennial" && config.season !== selectedSeason) {
        reason += `⚠️ ${config.label} is not recommended for ${selectedSeason} season. `;
      }

      if (matchPercentage >= 80) {
        reason += `${config.label} is an excellent choice for this soil.`;
      } else if (matchPercentage >= 65) {
        reason += `${config.label} is a good option with proper fertilizer management.`;
      } else if (matchPercentage >= 50) {
        reason += `${config.label} is viable but will require significant soil amendment.`;
      } else {
        reason += `${config.label} is not recommended for this soil.`;
      }

      return {
        key: key as CropKey,
        config,
        matchPercentage,
        expectedYield,
        profitPerAcre,
        costPerAcre,
        reason,
      };
    });

    // Sort by match percentage
    cropScores.sort((a, b) => b.matchPercentage - a.matchPercentage);

    // Build recommendations
    const results = cropScores.slice(0, 3).map(c => ({
      crop: c.config.label,
      matchPercentage: c.matchPercentage,
      expectedYieldPerAcre: c.expectedYield,
      expectedYieldTotal: round(c.expectedYield * totalAcres, 1),
      expectedRevenuePerAcre: round(c.expectedYield * c.config.pricePerMaund, 0),
      expectedRevenueTotal: round(c.expectedYield * c.config.pricePerMaund * totalAcres, 0),
      profitPerAcre: round(c.profitPerAcre, 0),
      profitTotal: round(c.profitPerAcre * totalAcres, 0),
      costPerAcre: round(c.costPerAcre, 0),
      costTotal: round(c.costPerAcre * totalAcres, 0),
      reason: c.reason,
      season: c.config.season,
    }));

    setRecommendations(results);
    setHasCalculated(true);
  };

  // Clear all inputs and results
  const handleClear = () => {
    setNitrogen("");
    setPhosphorus("");
    setPotassium("");
    setZinc("");
    setOrganicMatter("");
    setAcres("");
    setSelectedSeason("Rabi");
    setRecommendations([]);
    setError("");
    setHasCalculated(false);
  };

  const topRecommendation = recommendations[0];
  const alternativeRecommendations = recommendations.slice(1);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.pageHeader}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.pageTitle}>AI Crop Advisor</Text>
      </View>
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>

        {/* Input Section */}
        <LinearGradient colors={["#1B5E20", "#388E3C"]} style={styles.introCard}>
          <Text style={styles.introTitle}>🌾 Best Crop for Your Soil</Text>
          <Text style={styles.introSubtitle}>Enter your soil test values and select the season to get crop recommendations.</Text>
        </LinearGradient>

        <View style={styles.card}>
          <Text style={styles.sectionHeading}>📅 Season Selection</Text>
          <View style={styles.seasonRow}>
            <TouchableOpacity
              style={[styles.seasonButton, selectedSeason === "Rabi" && styles.seasonButtonActive]}
              onPress={() => setSelectedSeason("Rabi")}
            >
              <Text style={[styles.seasonButtonText, selectedSeason === "Rabi" && styles.seasonButtonTextActive]}>🌾 Rabi (Winter)</Text>
              <Text style={styles.seasonSubText}>Wheat, Gram, Mustard</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.seasonButton, selectedSeason === "Kharif" && styles.seasonButtonActive]}
              onPress={() => setSelectedSeason("Kharif")}
            >
              <Text style={[styles.seasonButtonText, selectedSeason === "Kharif" && styles.seasonButtonTextActive]}>🌽 Kharif (Summer)</Text>
              <Text style={styles.seasonSubText}>Rice, Cotton, Maize</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionHeading}>📊 Soil Test Values</Text>

          <View style={styles.row}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Nitrogen (N) - ppm *</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                placeholder="e.g., 25"
                value={nitrogen}
                onChangeText={setNitrogen}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Phosphorus (P) - ppm *</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                placeholder="e.g., 14"
                value={phosphorus}
                onChangeText={setPhosphorus}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Potassium (K) - ppm *</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                placeholder="e.g., 150"
                value={potassium}
                onChangeText={setPotassium}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Zinc (Zn) - ppm</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                placeholder="e.g., 1.5"
                value={zinc}
                onChangeText={setZinc}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.inputGroupFull}>
              <Text style={styles.inputLabel}>Organic Matter (%)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                placeholder="e.g., 0.8"
                value={organicMatter}
                onChangeText={setOrganicMatter}
              />
            </View>
            <View style={styles.inputGroupFull}>
              <Text style={styles.inputLabel}>Land Area (Acres) *</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                placeholder="e.g., 5"
                value={acres}
                onChangeText={setAcres}
              />
            </View>
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.actionButton} onPress={handleRecommend}>
              <LinearGradient colors={["#2E7D32", "#66BB6A"]} style={styles.actionGradient}>
                <Text style={styles.actionText}>🔍 Get Recommendation</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Results Section - Only shows after calculation */}
        {hasCalculated && recommendations.length > 0 && (
          <>
            {/* Top Recommendation Highlight */}
            <LinearGradient colors={["#FFF9C4", "#FFF176"]} style={styles.topPickCard}>
              <Text style={styles.topPickTitle}>🏆 Top Recommendation for {selectedSeason} Season</Text>
              <Text style={styles.topPickCrop}>{topRecommendation.crop}</Text>
              <View style={styles.matchContainer}>
                <Text style={styles.matchText}>Soil Match Score</Text>
                <Text style={styles.matchPercent}>{topRecommendation.matchPercentage}%</Text>
              </View>
              <View style={styles.yieldContainer}>
                <Text style={styles.yieldText}>Expected Yield</Text>
                <Text style={styles.yieldValue}>
                  {topRecommendation.expectedYieldPerAcre} maunds/acre
                  {Number(acres) > 1 && ` (${topRecommendation.expectedYieldTotal} total)`}
                </Text>
              </View>
              <Text style={styles.topPickReason}>{topRecommendation.reason}</Text>
            </LinearGradient>

            {/* Detailed Financial Breakdown */}
            <View style={styles.financialCard}>
              <Text style={styles.cardTitle}>💰 Cost & Profit Analysis (Per Acre)</Text>

              {/* Individual Expenses Breakdown */}
              <View style={styles.expenseRow}>
                <Text style={styles.expenseLabel}>🌱 Land Preparation</Text>
                <Text style={styles.expenseValue}>PKR 9,000</Text>
              </View>
              <View style={styles.expenseRow}>
                <Text style={styles.expenseLabel}>🌾 Seed Cost</Text>
                <Text style={styles.expenseValue}>PKR {(
                  topRecommendation.crop === "Wheat" ? "8,000" :
                  topRecommendation.crop === "Rice" ? "6,000" :
                  topRecommendation.crop === "Cotton" ? "12,000" :
                  topRecommendation.crop === "Maize" ? "5,500" : "25,000"
                )}</Text>
              </View>
              <View style={styles.expenseRow}>
                <Text style={styles.expenseLabel}>🧪 Fertilizers (NPK)</Text>
                <Text style={styles.expenseValue}>PKR {(topRecommendation.costPerAcre - 9000 -
                  (topRecommendation.crop === "Wheat" ? 8000 :
                   topRecommendation.crop === "Rice" ? 6000 :
                   topRecommendation.crop === "Cotton" ? 12000 :
                   topRecommendation.crop === "Maize" ? 5500 : 25000) - 15000 - 18000 - 7000 - 5000).toLocaleString()}</Text>
              </View>
              <View style={styles.expenseRow}>
                <Text style={styles.expenseLabel}>💧 Irrigation</Text>
                <Text style={styles.expenseValue}>PKR 15,000</Text>
              </View>
              <View style={styles.expenseRow}>
                <Text style={styles.expenseLabel}>👨‍🌾 Labor</Text>
                <Text style={styles.expenseValue}>PKR 18,000</Text>
              </View>
              <View style={styles.expenseRow}>
                <Text style={styles.expenseLabel}>🚜 Harvesting</Text>
                <Text style={styles.expenseValue}>PKR 7,000</Text>
              </View>
              <View style={styles.expenseRow}>
                <Text style={styles.expenseLabel}>📦 Miscellaneous</Text>
                <Text style={styles.expenseValue}>PKR 5,000</Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.financialRow}>
                <Text style={styles.financialLabel}>Total Investment</Text>
                <Text style={styles.financialValue}>PKR {topRecommendation.costPerAcre.toLocaleString()}</Text>
              </View>
              {Number(acres) > 1 && (
                <View style={styles.financialRow}>
                  <Text style={styles.financialLabel}>Total Investment ({acres} acres)</Text>
                  <Text style={styles.financialValueHighlight}>PKR {topRecommendation.costTotal.toLocaleString()}</Text>
                </View>
              )}

              <View style={styles.financialRow}>
                <Text style={styles.financialLabel}>Expected Revenue</Text>
                <Text style={styles.financialValue}>PKR {topRecommendation.expectedRevenuePerAcre.toLocaleString()}</Text>
              </View>
              {Number(acres) > 1 && (
                <View style={styles.financialRow}>
                  <Text style={styles.financialLabel}>Total Revenue</Text>
                  <Text style={styles.financialValueHighlight}>PKR {topRecommendation.expectedRevenueTotal.toLocaleString()}</Text>
                </View>
              )}

              <View style={styles.divider} />

              <View style={[styles.financialRow, styles.profitRow]}>
                <Text style={styles.profitLabel}>Estimated Profit</Text>
                <Text style={styles.profitValue}>PKR {topRecommendation.profitPerAcre.toLocaleString()}</Text>
              </View>
              {Number(acres) > 1 && (
                <View style={[styles.financialRow, styles.profitRow]}>
                  <Text style={styles.profitLabel}>Total Profit</Text>
                  <Text style={styles.profitValueHighlight}>PKR {topRecommendation.profitTotal.toLocaleString()}</Text>
                </View>
              )}

              <View style={styles.divider} />
              <Text style={styles.noteText}>
                * Based on 2026 market rates: Urea Rs.4,450/50kg, DAP Rs.14,450/50kg, SOP Rs.11,800/50kg
              </Text>
              <Text style={styles.noteText}>
                * Harvesting cost estimated at Rs.7,000/acre (combine harvester rental)
              </Text>
            </View>

            {/* Alternative Options */}
            {alternativeRecommendations.length > 0 && (
              <View style={styles.card}>
                <Text style={styles.sectionHeading}>🔄 Alternative Crops to Consider</Text>
                {alternativeRecommendations.map((rec, idx) => (
                  <View key={idx} style={styles.altItem}>
                    <View style={styles.altHeader}>
                      <Text style={styles.altCrop}>{rec.crop}</Text>
                      <Text style={styles.altMatch}>{rec.matchPercentage}% Match</Text>
                    </View>
                    <View style={styles.altDetails}>
                      <Text style={styles.altYield}>Yield: {rec.expectedYieldPerAcre} maunds/acre</Text>
                      <Text style={styles.altProfit}>Est. Profit: PKR {rec.profitPerAcre.toLocaleString()}/acre</Text>
                    </View>
                    <Text style={styles.altReason}>{rec.reason}</Text>
                  </View>
                ))}
              </View>
            )}
          </>
        )}

        {hasCalculated && recommendations.length === 0 && !error && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No recommendations available. Please check your inputs.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F5F7F5" },
  container: { flex: 1, paddingHorizontal: 20 },
  contentContainer: { paddingBottom: 40, paddingTop: 10 },
  pageHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
    backgroundColor: "#F5F7F5",
  },
  backButton: { width: 36, height: 36, backgroundColor: "#E8F5E9", borderRadius: 12, justifyContent: "center", alignItems: "center", marginRight: 10 },
  backText: { fontSize: 18, color: "#1B5E20" },
  pageTitle: { fontSize: 22, fontWeight: "900", color: "#1B5E20" },
  introCard: { borderRadius: 24, padding: 22, marginBottom: 18 },
  introTitle: { color: "#FFF", fontSize: 20, fontWeight: "900", marginBottom: 8 },
  introSubtitle: { color: "#E8F5E9", fontSize: 14, lineHeight: 20, marginBottom: 10 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 24, padding: 20, marginBottom: 18, shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 12, elevation: 4 },
  sectionHeading: { fontSize: 16, fontWeight: "900", color: "#1B5E20", marginBottom: 12 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 14 },
  inputGroup: { flex: 1, marginRight: 12 },
  inputGroupFull: { flex: 1, marginRight: 12 },
  inputLabel: { fontSize: 12, color: "#4A4A4A", marginBottom: 6, fontWeight: "700" },
  input: { height: 48, borderWidth: 1, borderColor: "#DCECDD", borderRadius: 14, paddingHorizontal: 14, backgroundColor: "#F7FCF7", color: "#1F1F1F" },
  errorText: { color: "#C62828", marginTop: 12, fontWeight: "700" },
  buttonRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 10, gap: 12 },
  actionButton: { flex: 2, borderRadius: 18, overflow: "hidden" },
  actionGradient: { paddingVertical: 16, justifyContent: "center", alignItems: "center" },
  actionText: { color: "#FFF", fontSize: 15, fontWeight: "900" },
  clearButton: { flex: 1, backgroundColor: "#E8F5E9", borderRadius: 18, justifyContent: "center", alignItems: "center", borderWidth: 1, borderColor: "#1B5E20" },
  clearButtonText: { color: "#1B5E20", fontSize: 15, fontWeight: "800" },
  seasonRow: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  seasonButton: { flex: 1, backgroundColor: "#F0F0F0", paddingVertical: 12, borderRadius: 16, alignItems: "center", borderWidth: 1, borderColor: "#DDD" },
  seasonButtonActive: { backgroundColor: "#1B5E20", borderColor: "#FBC02D" },
  seasonButtonText: { fontSize: 16, fontWeight: "700", color: "#333" },
  seasonButtonTextActive: { color: "#FFF" },
  seasonSubText: { fontSize: 10, color: "#666", marginTop: 2 },
  topPickCard: { borderRadius: 24, padding: 20, marginBottom: 18, borderWidth: 1, borderColor: "#FBC02D", backgroundColor: "#FFFDF5" },
  topPickTitle: { fontSize: 14, fontWeight: "800", color: "#B8860B", marginBottom: 4 },
  topPickCrop: { fontSize: 28, fontWeight: "900", color: "#1B5E20", marginBottom: 8 },
  matchContainer: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: "#F0F0F0" },
  matchText: { fontSize: 14, color: "#555" },
  matchPercent: { fontSize: 18, fontWeight: "800", color: "#1B5E20" },
  yieldContainer: { marginBottom: 12, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: "#F0F0F0" },
  yieldText: { fontSize: 14, color: "#555", marginBottom: 4 },
  yieldValue: { fontSize: 16, fontWeight: "700", color: "#2E7D32" },
  topPickReason: { fontSize: 14, color: "#444", lineHeight: 20 },
  financialCard: { backgroundColor: "#FFFFFF", borderRadius: 24, padding: 20, marginBottom: 18 },
  cardTitle: { fontSize: 18, fontWeight: "900", color: "#1B5E20", marginBottom: 16 },
  financialRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  financialLabel: { fontSize: 14, color: "#555" },
  financialValue: { fontSize: 14, fontWeight: "600", color: "#333" },
  financialValueHighlight: { fontSize: 15, fontWeight: "800", color: "#1B5E20" },
  profitRow: { marginTop: 4, paddingTop: 8, borderTopWidth: 1, borderTopColor: "#EEE" },
  profitLabel: { fontSize: 16, fontWeight: "900", color: "#1B5E20" },
  profitValue: { fontSize: 18, fontWeight: "900", color: "#2E7D32" },
  profitValueHighlight: { fontSize: 18, fontWeight: "900", color: "#2E7D32" },
  divider: { height: 1, backgroundColor: "#E0E0E0", marginVertical: 12 },
  noteText: { fontSize: 10, color: "#999", textAlign: "center", marginTop: 8 },
  altItem: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#F0F0F0" },
  altHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  altCrop: { fontSize: 16, fontWeight: "800", color: "#333" },
  altMatch: { fontSize: 13, fontWeight: "700", color: "#1B5E20" },
  altDetails: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  altYield: { fontSize: 12, color: "#666" },
  altProfit: { fontSize: 13, fontWeight: "700", color: "#2E7D32" },
  altReason: { fontSize: 12, color: "#777", lineHeight: 16 },
  emptyState: { padding: 40, alignItems: "center", backgroundColor: "#FFF", borderRadius: 24 },
  emptyStateText: { fontSize: 16, color: "#999", textAlign: "center" },
  expenseRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  expenseLabel: {
    fontSize: 13,
    color: "#555",
  },
  expenseValue: {
    fontSize: 13,
    fontWeight: "600",
    color: "#333",
  },
});