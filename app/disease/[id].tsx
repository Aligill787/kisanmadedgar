import { Stack, useLocalSearchParams } from "expo-router";
import React, { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import FallbackImage from "../../components/FallbackImage";
import { useTranslation } from "../../context/LanguageContext";
import { CropName } from "../../src/data/diseaseDatabase";
import { useDiseases } from "../hooks/useDiseases";


const CROP_EMOJIS: Record<CropName, string> = {
  Wheat: "🌾",
  Cotton: "🌿",
  Rice: "🍚",
};

// ─── Urdu market data ────────────────────────────────────────────────────────
const URDU_CITIES = ["لاہور", "ملتان", "فیصل آباد", "کراچی", "پشاور"];
const URDU_SHOPS = [
  "لاسانی ایگرو سروسز اور ظفر برادرز، جی ٹی روڈ، شاہدرہ مور کے قریب، لاہور",
  "ایگریسائیڈز پرائیویٹ لمیٹڈ، چوبرجی شاپنگ سینٹر، ملتان روڈ، لاہور",
  "وہاڑی روڈ اور خانیوال روڈ کے زرعی کیمیکل ڈیلر، ملتان",
  "رانا ذاری کارپوریشن، نئی سبزی منڈی، صادھر، جھنگ روڈ، فیصل آباد",
  "فائیو اسٹار ایگرو کیمیکلز اور رائل ایگرو کیمیکلز، پرانی سبزی منڈی، کراچی",
  "فارمیسٹو کیمیکلز اور سوات ایگرو کیمیکلز، ڈینز ٹریڈ سینٹر، صدر روڈ، پشاور",
];

// ─── Chemical solution timing/dosage/method Urdu translations ─────────────────
// Translate common English phrases used in chemical solutions to Urdu.
// Product names and active ingredient names remain as-is (scientific/brand names).
function translateChemText(text: string): string {
  // Dosage translations
  const dosageMap: [RegExp, string][] = [
    [/(\d+[\d–-]*\d*)\s*ml\s*\/\s*acre/gi, "$1 ملی لیٹر فی ایکڑ"],
    [/(\d+[\d–-]*\d*)\s*g\s*\/\s*acre/gi, "$1 گرام فی ایکڑ"],
    [/(\d+[\d–-]*\d*)\s*kg\s*\/\s*acre/gi, "$1 کلو گرام فی ایکڑ"],
    [/(\d+[\d–-]*\d*)\s*kg\s*\/\s*kg seed/gi, "$1 کلو گرام فی کلو بیج"],
    [/(\d+[\d–-]*\d*)\s*g\s*\/\s*kg seed/gi, "$1 گرام فی کلو بیج"],
    [/(\d+[\d–-]*\d*)\s*L\s*\/\s*acre/gi, "$1 لیٹر فی ایکڑ"],
    [/per label/gi, "لیبل کے مطابق"],
    [/Per label/gi, "لیبل کے مطابق"],
    [/Per agronomist \/ label/gi, "زرعی ماہر / لیبل کے مطابق"],
  ];

  // Timing translations
  const timingMap: [RegExp, string][] = [
    [/At disease first sight/gi, "بیماری کی پہلی علامت پر"],
    [/repeat (\d+[\d–-]*\d*) days if wet weather continues/gi, "اگر گیلا موسم جاری رہے تو $1 دن بعد دہرائیں"],
    [/Alternate with Tilt in same season if needed for resistance management/gi, "مزاحمت کنٹرول کے لیے اگر ضروری ہو تو اسی موسم میں Tilt کے ساتھ ادل بدل کریں"],
    [/Tillering to early grain fill when pustules appear/gi, "ٹلرنگ سے دانے بھرنے کے ابتدائی مرحلے تک جب پھوڑے ظاہر ہوں"],
    [/Second spray (\d+[\d–-]*\d*) days after first if infection persists/gi, "انفیکشن برقرار رہنے پر پہلے سپرے کے $1 دن بعد دوسرا سپرے"],
    [/At very first stem lesions; critical before heading/gi, "تنے کے پہلے زخموں پر؛ سر نکلنے سے پہلے انتہائی ضروری"],
    [/Alternate chemistry with Amistar Top if second spray needed/gi, "دوسرا اسپرے درکار ہو تو Amistar Top سے متبادل کیمیکل استعمال کریں"],
    [/Seed treatment before sowing only/gi, "صرف بوائی سے پہلے بیج کا علاج"],
    [/Pre-sowing seed dressing/gi, "بوائی سے پہلے بیج کا علاج"],
    [/Mandatory seed treatment before sowing/gi, "بوائی سے پہلے لازمی بیج علاج"],
    [/At first visible colonies; before flag leaf emergence ideally/gi, "پہلی نظر آنے والی کالونیوں پر؛ ترجیحاً جھنڈی کے پتے سے پہلے"],
    [/Cool weather; avoid oil mixes; repeat (\d+[\d–-]*\d*) days/gi, "ٹھنڈے موسم میں؛ تیل کی ملاوٹ سے بچیں؛ $1 دن بعد دہرائیں"],
    [/T1 \(GS30–32\) protectant; T2 at flag leaf if wet/gi, "T1 (GS30–32) محافظ؛ گیلے موسم میں جھنڈی پر T2"],
    [/Early lesion appearance on lower canopy/gi, "نچلی چھتر پر ابتدائی زخموں پر"],
    [/Full ear emergence — early flowering \(critical 3–5 day window\)/gi, "مکمل بال نکلنا — ابتدائی پھول (اہم 3–5 دن کی کھڑکی)"],
    [/Same flowering window if approved/gi, "منظور ہو تو اسی پھول کی مدت میں"],
    [/At first tan lesions spreading upward/gi, "اوپر پھیلتے ہلکے بھورے زخموں پر"],
    [/Protectant \+ curative combo in high humidity/gi, "زیادہ نمی میں محافظ + علاجی مجموعہ"],
    [/Seedling dressing before drill/gi, "کاشت سے پہلے پودے کا علاج"],
    [/At first crown lesions/gi, "پہلے تاج کے زخموں پر"],
    [/Immediately at (\d+)% crop emergence/gi, "فوری طور پر $1% فصل نکلنے پر"],
    [/At booting or when lesions noted/gi, "بوٹنگ پر یا زخم نظر آنے پر"],
    [/Before sowing; deep application/gi, "بوائی سے پہلے؛ گہری لگائیں"],
    [/At heading/gi, "سر نکلنے پر"],
    [/Apply immediately on disease detection/gi, "بیماری معلوم ہونے پر فوری لگائیں"],
    [/At first spot; repeat if (\d+) days remain in crop/gi, "پہلے دھبے پر؛ اگر $1 دن باقی ہوں تو دہرائیں"],
    [/Seedling to 4-leaf stage/gi, "پودے سے 4 پتوں کے مرحلے تک"],
    [/At knee-height and again at booting/gi, "گھٹنے کی اونچائی پر اور پھر بوٹنگ پر"],
    [/Apply at first symptom appearance/gi, "پہلی علامت ظاہر ہونے پر لگائیں"],
    [/At first flag leaf symptom/gi, "جھنڈی کے پتے پر پہلی علامت پر"],
  ];

  // Application method translations
  const methodMap: [RegExp, string][] = [
    [/Mix in 600 L water per acre; calibrate sprayer; use flat-fan nozzles\./gi, "فی ایکڑ 600 لیٹر پانی میں ملائیں؛ سپریئر کو کیلیبریٹ کریں؛ فلیٹ-فین نوزلز استعمال کریں۔"],
    [/Mix in 400–500 L water per acre for dense canopy crops\./gi, "گھنی فصلوں کے لیے فی ایکڑ 400–500 لیٹر پانی میں ملائیں۔"],
    [/Slurry treat seed in cement mixer or poly bag; air-dry in shade before drilling/gi, "سیمنٹ مکسر یا پولی بیگ میں بیج کو سلری سے علاج کریں؛ کاشت سے پہلے سایہ میں خشک کریں"],
    [/Uniform slurry; dry shade; sow same day if possible/gi, "یکساں سلری؛ سایہ میں خشک؛ ممکن ہو تو اسی دن بوئیں"],
    [/Commercial slurry treater preferred/gi, "کمرشل سلری ٹریٹر ترجیحی ہے"],
    [/Drench around base; good soil moisture required/gi, "بنیاد کے گرد ڈرینچ کریں؛ اچھی مٹی کی نمی ضروری ہے"],
    [/Soil drench at base of crown/gi, "تاج کی بنیاد پر مٹی ڈرینچ"],
    [/Band apply at sowing or furrow drench/gi, "بوائی پر بینڈ لگائیں یا کھال میں ڈرینچ"],
    [/Foliar spray/gi, "پتوں پر اسپرے"],
    [/Per agronomist direction/gi, "زرعی ماہر کی ہدایت کے مطابق"],
    [/Seed treatment/gi, "بیج کا علاج"],
  ];

  let result = text;
  const allMaps = [...dosageMap, ...timingMap, ...methodMap];
  for (const [pattern, replacement] of allMaps) {
    if (typeof replacement === "string") {
      result = result.replace(pattern, replacement);
    }
  }
  return result;
}

function translatePrice(text: string): string {
  let result = text;
  result = result.replace(/PKR/gi, "روپے");
  result = result.replace(/\(indicative\)/gi, "(تخمینہ)");
  result = result.replace(/\/ L/gi, "فی لیٹر");
  result = result.replace(/\/ kg/gi, "فی کلو");
  result = result.replace(/\/ g/gi, "فی گرام");
  result = result.replace(/\/ (\d+)\s*g/gi, "فی $1 گرام");
  result = result.replace(/\/ (\d+)\s*ml/gi, "فی $1 ملی لیٹر");
  result = result.replace(/\/ bottle/gi, "فی بوتل");
  result = result.replace(/\/ unit/gi, "فی یونٹ");
  result = result.replace(/\/ pack/gi, "فی پیک");
  result = result.replace(/\/ 8\s*kg/gi, "فی 8 کلو");
  result = result.replace(/combined/gi, "مشترکہ");
  result = result.replace(/high\s*–\s*restricted/gi, "زیادہ – ممنوعہ");
  return result;
}

export default function DiseaseDetailScreen() {
  const { diseases: allDiseases } = useDiseases();

  const { t, language } = useTranslation();
  const { id, cropName: paramCropName } = useLocalSearchParams<{ id?: string; cropName?: string }>();
  const cropName = useMemo(() => {
    if (paramCropName) {
      // Normalize cropName from parameters
      const normalized = paramCropName.trim().toLowerCase();
      if (normalized === 'wheat' || normalized === 'r1') return 'Wheat';
      if (normalized === 'rice' || normalized === 'k1') return 'Rice';
      if (normalized === 'cotton' || normalized === 'k2') return 'Cotton';
      return paramCropName;
    }
    const cleanId = String(id || "").trim().toLowerCase();
    if (cleanId === "r1" || cleanId === "wheat") return "Wheat";
    if (cleanId === "k1" || cleanId === "rice") return "Rice";
    if (cleanId === "k2" || cleanId === "cotton") return "Cotton";
    return cleanId.charAt(0).toUpperCase() + cleanId.slice(1);
  }, [id, paramCropName]);

  const diseases = useMemo(() => {
    if (!cropName) return [];
    return allDiseases.filter((d) => d.crop.toLowerCase() === cropName.toLowerCase());
  }, [cropName, allDiseases]);

  const isUrdu = language === "ur";

  const emoji = CROP_EMOJIS[cropName as CropName] || "🌾";

  // Crop title in selected language
  const cropTitle = (() => {
    if (isUrdu) {
      if (cropName === "Wheat") return "گندم";
      if (cropName === "Cotton") return "کپاس";
      if (cropName === "Rice") return "چاول";
    }
    return cropName;
  })();

  // Overview text
  const overview = (() => {
    if (cropName === "Wheat") return t("disOverviewWheat");
    if (cropName === "Cotton") return t("disOverviewCotton");
    if (cropName === "Rice") return t("disOverviewRice");
    return t("disDetailNoDisease");
  })();

  if (diseases.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ title: t("titleDisease") }} />
        <View style={styles.emptyContainer}>
          <Text style={styles.loadingText}>{t("disDetailNoDisease")}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ title: cropTitle }} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top crop header */}
        <View style={styles.topSection}>
          <Text style={[styles.cropTitle, isUrdu && styles.urduText]}>
            {emoji} {cropTitle}
          </Text>
          <Text style={[styles.overviewText, isUrdu && styles.urduText]}>
            {overview}
          </Text>
        </View>

        {diseases.map((disease) => {
          // ── Display values ──────────────────────────────────────────────
          const displayName = isUrdu
            ? (disease.nameUrdu || disease.nameEnglish)
            : disease.nameEnglish;

          const displaySymptoms = isUrdu && disease.symptomsUrdu && disease.symptomsUrdu.length > 0
            ? disease.symptomsUrdu
            : disease.symptoms;

          const displayCausal = isUrdu && disease.causalOrganismUrdu
            ? disease.causalOrganismUrdu
            : disease.causalOrganism;

          const displayYieldLoss = isUrdu && disease.yieldLossUrdu
            ? disease.yieldLossUrdu
            : disease.yieldLoss;

          const displayOrganic = isUrdu && disease.organicRemedyUrdu
            ? disease.organicRemedyUrdu
            : disease.organicRemedy;

          const displayPrevention = isUrdu && disease.preventionTipsUrdu && disease.preventionTipsUrdu.length > 0
            ? disease.preventionTipsUrdu
            : disease.preventionTips;

          const displayCities = isUrdu
            ? URDU_CITIES
            : disease.marketAvailability.cities;

          const displayShops = isUrdu
            ? URDU_SHOPS
            : disease.marketAvailability.shops;

          return (
            <View key={disease.id} style={styles.card}>
              {/* Disease Image */}
              <FallbackImage
                source={disease.infectedImageUrl}
                style={styles.diseaseImage}
                contentFit="cover"
              />

              {/* Disease name */}
              <Text style={[styles.diseaseTitle, isUrdu && styles.urduText]}>
                {displayName}
              </Text>

              {/* Causal Organism badge */}
              <View style={styles.badgeRow}>
                <Text style={[styles.severityBadge, isUrdu && styles.urduText]}>
                  {t("disDetailCausal")}:{" "}
                  {isUrdu
                    ? displayCausal
                    : displayCausal.split("(")[0].trim()}
                </Text>
              </View>

              {/* Symptoms */}
              <Text style={[styles.sectionLabel, isUrdu && styles.urduText]}>
                {t("disDetailSymptoms")}
              </Text>
              {displaySymptoms.map((symptom, i) => (
                <Text
                  key={i}
                  style={[styles.bulletPoint, isUrdu && styles.urduText]}
                >
                  {"• "}
                  {symptom}
                </Text>
              ))}

              {/* Yield Loss */}
              <Text style={[styles.sectionLabel, isUrdu && styles.urduText]}>
                {t("disDetailYieldLoss")}
              </Text>
              <Text style={[styles.sectionText, isUrdu && styles.urduText]}>
                {displayYieldLoss}
              </Text>

              {/* Chemical Solutions */}
              <Text style={[styles.sectionLabel, isUrdu && styles.urduText]}>
                {t("disDetailChemical")}
              </Text>
              {disease.chemicalSolutions.map((sol, i) => (
                <View key={i} style={styles.solutionBox}>
                  {/* Product name — brand/scientific, keep as-is */}
                  <Text style={styles.productName}>{sol.productName}</Text>

                  {/* Active ingredient — scientific name, keep as-is */}
                  <View style={styles.chemRow}>
                    <Text style={[styles.chemLabel, isUrdu && styles.urduText]}>
                      {t("disDetailActive")}:{" "}
                    </Text>
                    <Text style={styles.chemValue}>{sol.activeIngredient}</Text>
                  </View>

                  {/* Dosage */}
                  <View style={styles.chemRow}>
                    <Text style={[styles.chemLabel, isUrdu && styles.urduText]}>
                      {t("disDetailDosage")}:{" "}
                    </Text>
                    <Text style={[styles.chemValue, isUrdu && styles.urduText]}>
                      {isUrdu
                        ? (sol.dosageUrdu || translateChemText(sol.dosage))
                        : sol.dosage}
                    </Text>
                  </View>

                  {/* Price */}
                  <View style={styles.chemRow}>
                    <Text style={[styles.chemLabel, isUrdu && styles.urduText]}>
                      {t("disDetailPrice")}:{" "}
                    </Text>
                    <Text style={styles.chemValue}>
                      {isUrdu ? translatePrice(sol.priceRange) : sol.priceRange}
                    </Text>
                  </View>

                  {/* Timing */}
                  <View style={styles.chemRow}>
                    <Text style={[styles.chemLabel, isUrdu && styles.urduText]}>
                      {t("disDetailTiming")}:{" "}
                    </Text>
                    <Text style={[styles.chemValue, isUrdu && styles.urduText]}>
                      {isUrdu
                        ? (sol.timingUrdu || translateChemText(sol.timing))
                        : sol.timing}
                    </Text>
                  </View>

                  {/* Application Method */}
                  <View style={styles.chemRow}>
                    <Text style={[styles.chemLabel, isUrdu && styles.urduText]}>
                      {isUrdu ? "استعمال کا طریقہ" : "Method"}:{" "}
                    </Text>
                    <Text style={[styles.chemValue, isUrdu && styles.urduText]}>
                      {isUrdu
                        ? (sol.applicationMethodUrdu ||
                            translateChemText(sol.applicationMethod))
                        : sol.applicationMethod}
                    </Text>
                  </View>
                </View>
              ))}

              {/* Organic Remedy */}
              <Text style={[styles.sectionLabel, isUrdu && styles.urduText]}>
                {t("disDetailOrganic")}
              </Text>
              <Text style={[styles.sectionText, isUrdu && styles.urduText]}>
                {displayOrganic}
              </Text>

              {/* Prevention Tips */}
              <Text style={[styles.sectionLabel, isUrdu && styles.urduText]}>
                {t("disDetailPrevention")}
              </Text>
              {displayPrevention.map((tip, i) => (
                <Text
                  key={i}
                  style={[styles.bulletPoint, isUrdu && styles.urduText]}
                >
                  {"• "}
                  {tip}
                </Text>
              ))}

              {/* Market Availability */}
              <Text style={[styles.sectionLabel, isUrdu && styles.urduText]}>
                {t("disDetailMarket")}
              </Text>
              <Text style={[styles.subLabel, isUrdu && styles.urduText]}>
                {t("disDetailCities")}:
              </Text>
              <Text style={[styles.sectionText, isUrdu && styles.urduText]}>
                {displayCities.join("، ")}
              </Text>

              <Text style={[styles.subLabel, isUrdu && styles.urduText]}>
                {t("disDetailShops")}:
              </Text>
              {displayShops.map((shop, i) => (
                <Text
                  key={i}
                  style={[styles.bulletPoint, isUrdu && styles.urduText]}
                >
                  {"• "}
                  {shop}
                </Text>
              ))}
            </View>
          );
        })}
        </ScrollView>
  
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F0F2F0" },
  scrollContent: { padding: 16, paddingBottom: 30 },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: { fontSize: 16, color: "#666", textAlign: "center" },
  topSection: {
    marginBottom: 16,
    padding: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E8F5E9",
  },
  cropTitle: { fontSize: 24, fontWeight: "900", color: "#1B5E20" },
  overviewText: { fontSize: 14, color: "#444", marginTop: 10, lineHeight: 22 },
  urduText: {
    textAlign: "right",
    writingDirection: "rtl",
    lineHeight: 26,
    fontFamily: undefined,
  },
  card: {
    marginBottom: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E8F5E9",
    overflow: "hidden",
  },
  diseaseImage: {
    width: "100%",
    height: 220,
    borderRadius: 12,
    marginBottom: 14,
    backgroundColor: "#E8F5E9",
  },
  diseaseTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#1B5E20",
    marginBottom: 6,
  },
  badgeRow: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    marginBottom: 12,
    flexWrap: "wrap",
  },
  severityBadge: {
    fontSize: 11,
    fontWeight: "700",
    color: "#D84315",
    backgroundColor: "#FFEBEE",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    flexShrink: 1,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: "900",
    color: "#1B5E20",
    marginTop: 14,
    marginBottom: 6,
  },
  subLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#2E7D32",
    marginTop: 8,
    marginBottom: 4,
  },
  sectionText: { fontSize: 13, color: "#555", lineHeight: 22 },
  bulletPoint: {
    fontSize: 13,
    color: "#555",
    lineHeight: 22,
    marginLeft: 8,
    marginTop: 4,
  },
  solutionBox: {
    backgroundColor: "#F5F5F5",
    borderRadius: 10,
    padding: 12,
    marginTop: 8,
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: "#2E7D32",
  },
  productName: {
    fontSize: 13,
    fontWeight: "900",
    color: "#1B5E20",
    marginBottom: 8,
  },
  chemRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 4,
    alignItems: "flex-start",
  },
  chemLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#444",
    lineHeight: 18,
  },
  chemValue: {
    fontSize: 12,
    color: "#555",
    lineHeight: 18,
    flex: 1,
    flexWrap: "wrap",
  },
});
