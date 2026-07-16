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
import { useTranslation } from "../context/LanguageContext";
import { type TranslationKey } from "../constants/translation";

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
  const { t, language } = useTranslation();
  const isUrdu = language === "ur";

  // Translation helpers
  const translateCropName = (crop: string) => {
    if (!isUrdu) return crop;
    const map: Record<string, string> = {
      Wheat: "گندم",
      Rice: "چاول",
      Cotton: "کپاس",
      Maize: "مکئی",
      Sugarcane: "گنا"
    };
    return map[crop] || crop;
  };

  const translateSeason = (season: string) => {
    if (!isUrdu) return season;
    const map: Record<string, string> = {
      Rabi: "ربیع",
      Kharif: "خریف",
      Perennial: "بارہماسی"
    };
    return map[season] || season;
  };

  const formatCurrency = (value: number) => {
    return isUrdu 
      ? `${value.toLocaleString()} روپے` 
      : `PKR ${value.toLocaleString()}`;
  };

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
      setError(isUrdu ? "براہ کرم نائٹروجن (N) کی درست قیمت درج کریں" : "Please enter valid Nitrogen (N) value");
      return;
    }
    if (isNaN(p) || p <= 0) {
      setError(isUrdu ? "براہ کرم فاسفورس (P) کی درست قیمت درج کریں" : "Please enter valid Phosphorus (P) value");
      return;
    }
    if (isNaN(k) || k <= 0) {
      setError(isUrdu ? "براہ کرم پوٹاشیم (K) کی درست قیمت درج کریں" : "Please enter valid Potassium (K) value");
      return;
    }
    if (isNaN(totalAcres) || totalAcres <= 0) {
      setError(isUrdu ? "براہ کرم ایکڑ میں زمین کا درست رقبہ درج کریں" : "Please enter valid land area in acres");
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
      if (isUrdu) {
        if (n < config.optN) deficiencies.push(`نائٹروجن (${n} < ${config.optN})`);
        if (p < config.optP) deficiencies.push(`فاسفورس (${p} < ${config.optP})`);
        if (k < config.optK) deficiencies.push(`پوٹاشیم (${k} < ${config.optK})`);
        if (!isNaN(zn) && zn > 0 && zn < config.optZn) deficiencies.push(`زنک (${zn} < ${config.optZn})`);
        if (!isNaN(om) && om > 0 && om < config.optOM) deficiencies.push(`نامیاتی مادہ (${om} < ${config.optOM}%)`);
      } else {
        if (n < config.optN) deficiencies.push(`Nitrogen (${n} < ${config.optN})`);
        if (p < config.optP) deficiencies.push(`Phosphorus (${p} < ${config.optP})`);
        if (k < config.optK) deficiencies.push(`Potassium (${k} < ${config.optK})`);
        if (!isNaN(zn) && zn > 0 && zn < config.optZn) deficiencies.push(`Zinc (${zn} < ${config.optZn})`);
        if (!isNaN(om) && om > 0 && om < config.optOM) deficiencies.push(`Organic Matter (${om} < ${config.optOM}%)`);
      }

      let reason = "";
      if (deficiencies.length === 0) {
        reason = isUrdu 
          ? `مٹی کے غذائی اجزاء ${translateCropName(config.label)} کے لیے بالکل متوازن ہیں۔ `
          : `Soil nutrients are perfectly balanced for ${config.label}. `;
      } else {
        reason = isUrdu
          ? `مٹی کا تجزیہ ${deficiencies.join("، ")} کی کمی ظاہر کرتا ہے۔ `
          : `Soil analysis shows ${deficiencies.join(", ")}. `;
      }

      // Add season note if off-season
      if (config.season !== "Perennial" && config.season !== selectedSeason) {
        const seasonDisplay = translateSeason(selectedSeason);
        reason += isUrdu
          ? `⚠️ ${translateCropName(config.label)} موسم ${seasonDisplay} کے لیے تجویز کردہ نہیں ہے۔ `
          : `⚠️ ${config.label} is not recommended for ${selectedSeason} season. `;
      }

      if (matchPercentage >= 80) {
        reason += isUrdu
          ? `${translateCropName(config.label)} اس مٹی کے لیے ایک بہترین انتخاب ہے۔`
          : `${config.label} is an excellent choice for this soil.`;
      } else if (matchPercentage >= 65) {
        reason += isUrdu
          ? `${translateCropName(config.label)} مناسب کھاد کے انتظام کے ساتھ ایک اچھا اختیار ہے۔`
          : `${config.label} is a good option with proper fertilizer management.`;
      } else if (matchPercentage >= 50) {
        reason += isUrdu
          ? `${translateCropName(config.label)} قابل عمل ہے لیکن مٹی میں اہم اصلاحات کی ضرورت ہوگی۔`
          : `${config.label} is viable but will require significant soil amendment.`;
      } else {
        reason += isUrdu
          ? `${translateCropName(config.label)} اس مٹی کے لیے تجویز کردہ نہیں ہے۔`
          : `${config.label} is not recommended for this soil.`;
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
      <View style={[styles.pageHeader, isUrdu && styles.urduRow]}>
        <TouchableOpacity onPress={() => router.back()} style={[styles.backButton, isUrdu && { marginRight: 0, marginLeft: 10 }]}>
          <Text style={styles.backText}>{isUrdu ? "→" : "←"}</Text>
        </TouchableOpacity>
        <Text style={styles.pageTitle}>{isUrdu ? "اے آئی فصل مشیر" : "AI Crop Advisor"}</Text>
      </View>
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>

        {/* Input Section */}
        <LinearGradient colors={["#1B5E20", "#388E3C"]} style={styles.introCard}>
          <Text style={[styles.introTitle, isUrdu && styles.urduText]}>
            {isUrdu ? "🌾 آپ کی مٹی کے لیے بہترین فصل" : "🌾 Best Crop for Your Soil"}
          </Text>
          <Text style={[styles.introSubtitle, isUrdu && styles.urduText]}>
            {isUrdu ? "اپنی مٹی کے ٹیسٹ کی قیمتیں درج کریں اور فصل کی سفارشات حاصل کرنے کے لیے موسم منتخب کریں۔" : "Enter your soil test values and select the season to get crop recommendations."}
          </Text>
        </LinearGradient>

        <View style={styles.card}>
          <Text style={[styles.sectionHeading, isUrdu && styles.urduText]}>{isUrdu ? "📅 موسم کا انتخاب" : "📅 Season Selection"}</Text>
          <View style={[styles.seasonRow, isUrdu && styles.urduRow]}>
            <TouchableOpacity
              style={[styles.seasonButton, selectedSeason === "Rabi" && styles.seasonButtonActive]}
              onPress={() => setSelectedSeason("Rabi")}
            >
              <Text style={[styles.seasonButtonText, selectedSeason === "Rabi" && styles.seasonButtonTextActive, isUrdu && styles.urduText]}>
                {isUrdu ? "🌾 ربیع (سردی)" : "🌾 Rabi (Winter)"}
              </Text>
              <Text style={[styles.seasonSubText, isUrdu && styles.urduText]}>
                {isUrdu ? "گندم، چنا، سرسوں" : "Wheat, Gram, Mustard"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.seasonButton, selectedSeason === "Kharif" && styles.seasonButtonActive]}
              onPress={() => setSelectedSeason("Kharif")}
            >
              <Text style={[styles.seasonButtonText, selectedSeason === "Kharif" && styles.seasonButtonTextActive, isUrdu && styles.urduText]}>
                {isUrdu ? "🌽 خریف (گرمی)" : "🌽 Kharif (Summer)"}
              </Text>
              <Text style={[styles.seasonSubText, isUrdu && styles.urduText]}>
                {isUrdu ? "چاول، کپاس، مکئی" : "Rice, Cotton, Maize"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={[styles.sectionHeading, isUrdu && styles.urduText]}>{isUrdu ? "📊 مٹی کے ٹیسٹ کی قیمتیں" : "📊 Soil Test Values"}</Text>

          <View style={[styles.row, isUrdu && styles.urduRow]}>
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, isUrdu && styles.urduText]}>{isUrdu ? "نائٹروجن (N) - پی پی ایم *" : "Nitrogen (N) - ppm *"}</Text>
              <TextInput
                style={[styles.input, isUrdu && styles.urduText]}
                keyboardType="numeric"
                placeholder={isUrdu ? "مثلاً 25" : "e.g., 25"}
                value={nitrogen}
                onChangeText={setNitrogen}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, isUrdu && styles.urduText]}>{isUrdu ? "فاسفورس (P) - پی پی ایم *" : "Phosphorus (P) - ppm *"}</Text>
              <TextInput
                style={[styles.input, isUrdu && styles.urduText]}
                keyboardType="numeric"
                placeholder={isUrdu ? "مثلاً 14" : "e.g., 14"}
                value={phosphorus}
                onChangeText={setPhosphorus}
              />
            </View>
          </View>

          <View style={[styles.row, isUrdu && styles.urduRow]}>
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, isUrdu && styles.urduText]}>{isUrdu ? "پوٹاشیم (K) - پی پی ایم *" : "Potassium (K) - ppm *"}</Text>
              <TextInput
                style={[styles.input, isUrdu && styles.urduText]}
                keyboardType="numeric"
                placeholder={isUrdu ? "مثلاً 150" : "e.g., 150"}
                value={potassium}
                onChangeText={setPotassium}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, isUrdu && styles.urduText]}>{isUrdu ? "زنک (Zn) - پی پی ایم" : "Zinc (Zn) - ppm"}</Text>
              <TextInput
                style={[styles.input, isUrdu && styles.urduText]}
                keyboardType="numeric"
                placeholder={isUrdu ? "مثلاً 1.5" : "e.g., 1.5"}
                value={zinc}
                onChangeText={setZinc}
              />
            </View>
          </View>

          <View style={[styles.row, isUrdu && styles.urduRow]}>
            <View style={styles.inputGroupFull}>
              <Text style={[styles.inputLabel, isUrdu && styles.urduText]}>{isUrdu ? "نامیاتی مادہ (%)" : "Organic Matter (%)"}</Text>
              <TextInput
                style={[styles.input, isUrdu && styles.urduText]}
                keyboardType="numeric"
                placeholder={isUrdu ? "مثلاً 0.8" : "e.g., 0.8"}
                value={organicMatter}
                onChangeText={setOrganicMatter}
              />
            </View>
            <View style={styles.inputGroupFull}>
              <Text style={[styles.inputLabel, isUrdu && styles.urduText]}>{isUrdu ? "زمین کا رقبہ (ایکڑ) *" : "Land Area (Acres) *"}</Text>
              <TextInput
                style={[styles.input, isUrdu && styles.urduText]}
                keyboardType="numeric"
                placeholder={isUrdu ? "مثلاً 5" : "e.g., 5"}
                value={acres}
                onChangeText={setAcres}
              />
            </View>
          </View>

          {error ? <Text style={[styles.errorText, isUrdu && styles.urduText]}>{error}</Text> : null}

          <View style={[styles.buttonRow, isUrdu && styles.urduRow]}>
            <TouchableOpacity style={styles.actionButton} onPress={handleRecommend}>
              <LinearGradient colors={["#2E7D32", "#66BB6A"]} style={styles.actionGradient}>
                <Text style={styles.actionText}>
                  {isUrdu ? "🔍 سفارش حاصل کریں" : "🔍 Get Recommendation"}
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
              <Text style={styles.clearButtonText}>
                {isUrdu ? "سب صاف کریں" : "Clear All"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Results Section - Only shows after calculation */}
        {hasCalculated && recommendations.length > 0 && (
          <>
            {/* Top Recommendation Highlight */}
            <LinearGradient colors={["#FFF9C4", "#FFF176"]} style={styles.topPickCard}>
              <Text style={[styles.topPickTitle, isUrdu && styles.urduText]}>
                {isUrdu ? `🏆 موسم ${translateSeason(selectedSeason)} کے لیے بہترین سفارش` : `🏆 Top Recommendation for ${selectedSeason} Season`}
              </Text>
              <Text style={[styles.topPickCrop, isUrdu && styles.urduText]}>{translateCropName(topRecommendation.crop)}</Text>
              <View style={[styles.matchContainer, isUrdu && styles.urduRow]}>
                <Text style={[styles.matchText, isUrdu && styles.urduText]}>{isUrdu ? "مٹی کا میچ اسکور" : "Soil Match Score"}</Text>
                <Text style={[styles.matchPercent, isUrdu && styles.urduText]}>{topRecommendation.matchPercentage}%</Text>
              </View>
              <View style={[styles.yieldContainer, isUrdu && { alignItems: "flex-end" }]}>
                <Text style={[styles.yieldText, isUrdu && styles.urduText]}>{isUrdu ? "متوقع پیداوار" : "Expected Yield"}</Text>
                <Text style={[styles.yieldValue, isUrdu && styles.urduText]}>
                  {isUrdu ? `${topRecommendation.expectedYieldPerAcre} من/ایکڑ` : `${topRecommendation.expectedYieldPerAcre} maunds/acre`}
                  {Number(acres) > 1 && (isUrdu ? ` (کل ${topRecommendation.expectedYieldTotal})` : ` (${topRecommendation.expectedYieldTotal} total)`)}
                </Text>
              </View>
              <Text style={[styles.topPickReason, isUrdu && styles.urduText]}>{topRecommendation.reason}</Text>
            </LinearGradient>

            {/* Detailed Financial Breakdown */}
            <View style={styles.financialCard}>
              <Text style={[styles.cardTitle, isUrdu && styles.urduText]}>{isUrdu ? "💰 لاگت اور منافع کا تجزیہ (فی ایکڑ)" : "💰 Cost & Profit Analysis (Per Acre)"}</Text>

              {/* Individual Expenses Breakdown */}
              <View style={[styles.expenseRow, isUrdu && styles.urduRow]}>
                <Text style={[styles.expenseLabel, isUrdu && styles.urduText]}>{isUrdu ? "🌱 زمین کی تیاری" : "🌱 Land Preparation"}</Text>
                <Text style={[styles.expenseValue, isUrdu && styles.urduText]}>{formatCurrency(9000)}</Text>
              </View>
              <View style={[styles.expenseRow, isUrdu && styles.urduRow]}>
                <Text style={[styles.expenseLabel, isUrdu && styles.urduText]}>{isUrdu ? "🌾 بیج کی لاگت" : "🌾 Seed Cost"}</Text>
                <Text style={[styles.expenseValue, isUrdu && styles.urduText]}>{formatCurrency(
                  topRecommendation.crop === "Wheat" ? 8000 :
                  topRecommendation.crop === "Rice" ? 6000 :
                  topRecommendation.crop === "Cotton" ? 12000 :
                  topRecommendation.crop === "Maize" ? 5500 : 25000
                )}</Text>
              </View>
              <View style={[styles.expenseRow, isUrdu && styles.urduRow]}>
                <Text style={[styles.expenseLabel, isUrdu && styles.urduText]}>{isUrdu ? "🧪 کھادیں (NPK)" : "🧪 Fertilizers (NPK)"}</Text>
                <Text style={[styles.expenseValue, isUrdu && styles.urduText]}>{formatCurrency(topRecommendation.costPerAcre - 9000 -
                  (topRecommendation.crop === "Wheat" ? 8000 :
                   topRecommendation.crop === "Rice" ? 6000 :
                   topRecommendation.crop === "Cotton" ? 12000 :
                   topRecommendation.crop === "Maize" ? 5500 : 25000) - 15000 - 18000 - 7000 - 5000)}</Text>
              </View>
              <View style={[styles.expenseRow, isUrdu && styles.urduRow]}>
                <Text style={[styles.expenseLabel, isUrdu && styles.urduText]}>{isUrdu ? "💧 آبپاشی" : "💧 Irrigation"}</Text>
                <Text style={[styles.expenseValue, isUrdu && styles.urduText]}>{formatCurrency(15000)}</Text>
              </View>
              <View style={[styles.expenseRow, isUrdu && styles.urduRow]}>
                <Text style={[styles.expenseLabel, isUrdu && styles.urduText]}>{isUrdu ? "👨‍🌾 مزدوری / لیبر" : "👨‍🌾 Labor"}</Text>
                <Text style={[styles.expenseValue, isUrdu && styles.urduText]}>{formatCurrency(18000)}</Text>
              </View>
              <View style={[styles.expenseRow, isUrdu && styles.urduRow]}>
                <Text style={[styles.expenseLabel, isUrdu && styles.urduText]}>{isUrdu ? "🚜 کٹائی" : "🚜 Harvesting"}</Text>
                <Text style={[styles.expenseValue, isUrdu && styles.urduText]}>{formatCurrency(7000)}</Text>
              </View>
              <View style={[styles.expenseRow, isUrdu && styles.urduRow]}>
                <Text style={[styles.expenseLabel, isUrdu && styles.urduText]}>{isUrdu ? "📦 متفرق" : "📦 Miscellaneous"}</Text>
                <Text style={[styles.expenseValue, isUrdu && styles.urduText]}>{formatCurrency(5000)}</Text>
              </View>

              <View style={styles.divider} />

              <View style={[styles.financialRow, isUrdu && styles.urduRow]}>
                <Text style={[styles.financialLabel, isUrdu && styles.urduText]}>{isUrdu ? "کل سرمایہ کاری" : "Total Investment"}</Text>
                <Text style={[styles.financialValue, isUrdu && styles.urduText]}>{formatCurrency(topRecommendation.costPerAcre)}</Text>
              </View>
              {Number(acres) > 1 && (
                <View style={[styles.financialRow, isUrdu && styles.urduRow]}>
                  <Text style={[styles.financialLabel, isUrdu && styles.urduText]}>{isUrdu ? `کل سرمایہ کاری (${acres} ایکڑ)` : `Total Investment (${acres} acres)`}</Text>
                  <Text style={[styles.financialValueHighlight, isUrdu && styles.urduText]}>{formatCurrency(topRecommendation.costTotal)}</Text>
                </View>
              )}

              <View style={[styles.financialRow, isUrdu && styles.urduRow]}>
                <Text style={[styles.financialLabel, isUrdu && styles.urduText]}>{isUrdu ? "متوقع آمدن" : "Expected Revenue"}</Text>
                <Text style={[styles.financialValue, isUrdu && styles.urduText]}>{formatCurrency(topRecommendation.expectedRevenuePerAcre)}</Text>
              </View>
              {Number(acres) > 1 && (
                <View style={[styles.financialRow, isUrdu && styles.urduRow]}>
                  <Text style={[styles.financialLabel, isUrdu && styles.urduText]}>{isUrdu ? "کل متوقع آمدن" : "Total Revenue"}</Text>
                  <Text style={[styles.financialValueHighlight, isUrdu && styles.urduText]}>{formatCurrency(topRecommendation.expectedRevenueTotal)}</Text>
                </View>
              )}

              <View style={styles.divider} />

              <View style={[styles.financialRow, styles.profitRow, isUrdu && styles.urduRow]}>
                <Text style={[styles.profitLabel, isUrdu && styles.urduText]}>{isUrdu ? "متوقع منافع" : "Estimated Profit"}</Text>
                <Text style={[styles.profitValue, isUrdu && styles.urduText]}>{formatCurrency(topRecommendation.profitPerAcre)}</Text>
              </View>
              {Number(acres) > 1 && (
                <View style={[styles.financialRow, styles.profitRow, isUrdu && styles.urduRow]}>
                  <Text style={[styles.profitLabel, isUrdu && styles.urduText]}>{isUrdu ? "کل منافع" : "Total Profit"}</Text>
                  <Text style={[styles.profitValueHighlight, isUrdu && styles.urduText]}>{formatCurrency(topRecommendation.profitTotal)}</Text>
                </View>
              )}

              <View style={styles.divider} />
              <Text style={[styles.noteText, isUrdu && styles.urduText]}>
                {isUrdu ? "* 2026 مارکیٹ ریٹس پر مبنی: یوریا 4,450 روپے/50کلو، ڈی اے پی 14,450 روپے/50کلو، ایس او پی 11,800 روپے/50کلو" : "* Based on 2026 market rates: Urea Rs.4,450/50kg, DAP Rs.14,450/50kg, SOP Rs.11,800/50kg"}
              </Text>
              <Text style={[styles.noteText, isUrdu && styles.urduText]}>
                {isUrdu ? "* کٹائی کی لاگت کا تخمینہ 7,000 روپے فی ایکڑ (کمبائن ہارویسٹر کرایہ)" : "* Harvesting cost estimated at Rs.7,000/acre (combine harvester rental)"}
              </Text>
            </View>

            {/* Alternative Options */}
            {alternativeRecommendations.length > 0 && (
              <View style={styles.card}>
                <Text style={[styles.sectionHeading, isUrdu && styles.urduText]}>{isUrdu ? "🔄 دیگر متبادل فصلیں" : "🔄 Alternative Crops to Consider"}</Text>
                {alternativeRecommendations.map((rec, idx) => (
                  <View key={idx} style={styles.altItem}>
                    <View style={[styles.altHeader, isUrdu && styles.urduRow]}>
                      <Text style={[styles.altCrop, isUrdu && styles.urduText]}>{translateCropName(rec.crop)}</Text>
                      <Text style={[styles.altMatch, isUrdu && styles.urduText]}>{isUrdu ? `${rec.matchPercentage}% مطابقت` : `${rec.matchPercentage}% Match`}</Text>
                    </View>
                    <View style={[styles.altDetails, isUrdu && styles.urduRow]}>
                      <Text style={[styles.altYield, isUrdu && styles.urduText]}>
                        {isUrdu ? `پیداوار: ${rec.expectedYieldPerAcre} من/ایکڑ` : `Yield: ${rec.expectedYieldPerAcre} maunds/acre`}
                      </Text>
                      <Text style={[styles.altProfit, isUrdu && styles.urduText]}>
                        {isUrdu ? `متوقع منافع: ${formatCurrency(rec.profitPerAcre)}/ایکڑ` : `Est. Profit: ${formatCurrency(rec.profitPerAcre)}/acre`}
                      </Text>
                    </View>
                    <Text style={[styles.altReason, isUrdu && styles.urduText]}>{rec.reason}</Text>
                  </View>
                ))}
              </View>
            )}
          </>
        )}

        {hasCalculated && recommendations.length === 0 && !error && (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyStateText, isUrdu && styles.urduText]}>
              {isUrdu ? "کوئی سفارش دستیاب نہیں ہے۔ براہ کرم اپنے ان پٹس چیک کریں۔" : "No recommendations available. Please check your inputs."}
            </Text>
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
  // RTL / Urdu support
  urduText: {
    textAlign: "right",
    writingDirection: "rtl",
    fontFamily: undefined, // use system Urdu font
    lineHeight: 24,
  },
  urduRow: {
    flexDirection: "row-reverse",
  },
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