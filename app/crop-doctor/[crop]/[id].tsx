import type { Href } from "expo-router";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import {
    Alert,
    Linking,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import FallbackImage from "../../../components/FallbackImage";
import { useTranslation } from "../../../context/LanguageContext";
import { useSettings } from "../../../context/SettingsContext";
import { useThemeColor } from "../../../hooks/use-theme-color";
import {
    cropNameToSlug,
    cropSlugToName,
    getDiseaseById,
    isCropSlug,
} from "../../../src/data/diseaseDatabase";

const WHATSAPP = "923001234567";

const URDU_CITIES = ["لاہور", "ملتان", "فیصل آباد", "کراچی", "پشاور"];
const URDU_SHOPS = [
  "ہال روڈ اور بند روڈ کیڑے مار ادویات کی قطار (لاہور)",
  "نشتر چوک / عبدالی روڈ زرعی مارکیٹ (ملتان)",
  "جھنگ روڈ اور سوسن روڈ ان پٹ ڈیلرز (فیصل آباد)",
  "سپر ہائی وے اور ملیر زرعی کیمیکل زون (کراچی)",
  "دلازاک روڈ اور رنگ روڈ اسپرے شاپس (پشاور)",
];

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
    [/Alternate chemistry with Amistar Top if second spray needed/gi, "دوسرا سپرے درکار ہو تو Amistar Top سے متبادل کیمیکل استعمال کریں"],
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

export default function CropDoctorDiseaseDetailScreen() {
  const { crop: cropParam, id } = useLocalSearchParams<{
    crop: string;
    id: string;
  }>();
  const router = useRouter();
  const navigation = useNavigation();
  const { darkMode } = useSettings();
  const { t, language } = useTranslation();
  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const cardBg = darkMode ? "#1F1F1F" : "#FFFFFF";
  const cardBorder = darkMode ? "#333" : "#E0E0E0";
  const muted = darkMode ? "#A0A0A0" : "#555";

  const cropSlug = String(cropParam || "").toLowerCase();
  const diseaseId = String(id || "");

  const disease = useMemo(
    () => getDiseaseById(diseaseId),
    [diseaseId]
  );

  const cropOk = isCropSlug(cropSlug);
  const match = Boolean(
    disease && cropOk && disease.crop === cropSlugToName[cropSlug]
  );

  const isUrdu = language === "ur";

  useLayoutEffect(() => {
    if (disease) {
      navigation.setOptions({
        title: isUrdu ? (disease.nameUrdu || disease.nameEnglish) : disease.nameEnglish,
      });
    }
  }, [disease, navigation, isUrdu]);

  useEffect(() => {
    if (!cropOk) {
      router.replace("/crop-doctor");
      return;
    }
    if (disease && disease.crop !== cropSlugToName[cropSlug]) {
      router.replace(
        `/crop-doctor/${cropNameToSlug[disease.crop]}/${disease.id}` as Href
      );
      return;
    }
    if (!disease && diseaseId) {
      router.replace(`/crop-doctor/${cropSlug}` as Href);
    }
  }, [cropOk, cropSlug, disease, diseaseId, router]);

  const openWhatsApp = () => {
    if (!disease) return;
    const diseaseName = isUrdu ? (disease.nameUrdu || disease.nameEnglish) : disease.nameEnglish;
    const cropName = disease.crop;
    const cropDisplay = isUrdu
      ? (cropName === "Wheat" ? "گندم" : cropName === "Cotton" ? "کپاس" : "چاول")
      : cropName;
    const msg = isUrdu
      ? `سلام — مجھے ${cropDisplay} پر ${diseaseName} کے بارے میں مشورہ چاہیے۔`
      : `Salam — I need advice on ${diseaseName} on ${disease.crop}.`;
    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
    Linking.openURL(url).catch(() =>
      Alert.alert(
        isUrdu ? "خرابی" : "Error",
        isUrdu ? "واٹس ایپ نہیں کھل سکا۔" : "Could not open WhatsApp."
      )
    );
  };

  const openLink = (url: string) => {
    Linking.openURL(url).catch(() =>
      Alert.alert(
        isUrdu ? "خرابی" : "Error",
        isUrdu ? "لنک نہیں کھولا جا سکا۔" : "Could not open link."
      )
    );
  };

  if (!disease || !match) {
    return (
      <View style={[styles.center, { backgroundColor }]}>
        <Text style={{ color: muted }}>{isUrdu ? "لوڈ ہو رہا ہے..." : "Loading…"}</Text>
      </View>
    );
  }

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
    <View style={[styles.root, { backgroundColor }]}>
      <SafeAreaView style={styles.safe} edges={["bottom"]}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <Text style={[styles.heading, { color: textColor }, isUrdu && styles.urduText]}>
            {isUrdu ? (disease.nameUrdu || disease.nameEnglish) : disease.nameEnglish}
          </Text>
          {!isUrdu && disease.nameUrdu ? (
            <Text style={styles.headingUr}>{disease.nameUrdu}</Text>
          ) : null}

          <FallbackImage
            source={disease.infectedImageUrl}
            style={styles.heroImage}
            contentFit="cover"
          />

          {/* Symptoms */}
          <Section title={t("cropDoctorSymptomsLabel")} textColor={textColor} cardBg={cardBg} cardBorder={cardBorder} isUrdu={isUrdu}>
            {displaySymptoms.map((s, i) => (
              <Text key={i} style={[styles.p, { color: textColor }, isUrdu && styles.urduText]}>
                • {s}
              </Text>
            ))}
          </Section>

          {/* Causal Organism */}
          <Section title={t("cropDoctorCausalOrganism")} textColor={textColor} cardBg={cardBg} cardBorder={cardBorder} isUrdu={isUrdu}>
            <Text style={[styles.p, { color: textColor }, isUrdu && styles.urduText]}>
              {isUrdu ? displayCausal : displayCausal.split("(")[0].trim()}
            </Text>
          </Section>

          {/* Yield Loss */}
          <Section title={t("cropDoctorYieldLoss")} textColor={textColor} cardBg={cardBg} cardBorder={cardBorder} isUrdu={isUrdu}>
            <Text style={[styles.p, { color: textColor }, isUrdu && styles.urduText]}>
              {displayYieldLoss}
            </Text>
          </Section>

          {/* Chemical Solutions */}
          <Section
            title={t("cropDoctorChemicalSolution")}
            textColor={textColor}
            cardBg="#FFF8E1"
            cardBorder="#FFB74D"
            isUrdu={isUrdu}
          >
            {disease.chemicalSolutions.map((c, i) => (
              <View
                key={i}
                style={[
                  styles.chemBlock,
                  i === disease.chemicalSolutions.length - 1 && styles.chemBlockLast,
                ]}
              >
                {/* Product name - brand name, keep in English */}
                <Text style={[styles.chemTitle, { color: textColor }, isUrdu && styles.urduTextLeft]}>
                  {i + 1}. {c.productName}
                </Text>

                {/* Active Ingredient - scientific name, keep in English */}
                <View style={[styles.chemRow, isUrdu && styles.urduRow]}>
                  <Text style={[styles.chemLabel, { color: muted }, isUrdu && styles.urduText]}>
                    {language === "ur" ? t("cropDoctorActiveIngredient") : "Active ingredient"}:{" "}
                  </Text>
                  <Text style={[styles.chemValue, { color: textColor }, isUrdu && styles.urduTextLeft]}>
                    {c.activeIngredient}
                  </Text>
                </View>

                {/* Dosage */}
                <View style={[styles.chemRow, isUrdu && styles.urduRow]}>
                  <Text style={[styles.chemLabel, { color: textColor }, isUrdu && styles.urduText]}>
                    {language === "ur" ? t("cropDoctorDosage") : "Dosage"}:{" "}
                  </Text>
                  <Text style={[styles.chemValue, { color: textColor }, isUrdu && styles.urduText]}>
                    {isUrdu ? (c.dosageUrdu || translateChemText(c.dosage)) : c.dosage}
                  </Text>
                </View>

                {/* Price Range */}
                <View style={[styles.chemRow, isUrdu && styles.urduRow]}>
                  <Text style={[styles.chemLabel, { color: textColor }, isUrdu && styles.urduText]}>
                    {language === "ur" ? t("cropDoctorPriceRange") : "Price range"}:{" "}
                  </Text>
                  <Text style={[styles.chemValue, { color: textColor }, isUrdu && styles.urduText]}>
                    {isUrdu ? translatePrice(c.priceRange) : c.priceRange}
                  </Text>
                </View>

                {/* Timing */}
                <View style={[styles.chemRow, isUrdu && styles.urduRow]}>
                  <Text style={[styles.chemLabel, { color: textColor }, isUrdu && styles.urduText]}>
                    {language === "ur" ? t("cropDoctorTiming") : "Timing"}:{" "}
                  </Text>
                  <Text style={[styles.chemValue, { color: textColor }, isUrdu && styles.urduText]}>
                    {isUrdu ? (c.timingUrdu || translateChemText(c.timing)) : c.timing}
                  </Text>
                </View>

                {/* Application Method */}
                <View style={[styles.chemRow, isUrdu && styles.urduRow]}>
                  <Text style={[styles.chemLabel, { color: textColor }, isUrdu && styles.urduText]}>
                    {language === "ur" ? t("cropDoctorApplicationMethod") : "Application"}:{" "}
                  </Text>
                  <Text style={[styles.chemValue, { color: textColor }, isUrdu && styles.urduText]}>
                    {isUrdu ? (c.applicationMethodUrdu || translateChemText(c.applicationMethod)) : c.applicationMethod}
                  </Text>
                </View>
              </View>
            ))}
          </Section>

          {/* Organic Remedy */}
          <Section title={t("cropDoctorOrganicRemedy")} textColor={textColor} cardBg="#E8F5E9" cardBorder="#81C784" isUrdu={isUrdu}>
            <Text style={[styles.p, { color: textColor }, isUrdu && styles.urduText]}>
              {displayOrganic}
            </Text>
          </Section>

          {/* Prevention Tips */}
          <Section title={t("cropDoctorPreventionTips")} textColor={textColor} cardBg={cardBg} cardBorder={cardBorder} isUrdu={isUrdu}>
            {displayPrevention.map((tip, i) => (
              <Text key={i} style={[styles.p, { color: textColor }, isUrdu && styles.urduText]}>
                {i + 1}. {tip}
              </Text>
            ))}
          </Section>

          {/* Market Availability */}
          <Section title={t("cropDoctorMarketAvailability")} textColor={textColor} cardBg={cardBg} cardBorder={cardBorder} isUrdu={isUrdu}>
            <Text style={[styles.subLabel, { color: muted }, isUrdu && styles.urduText]}>{t("cropDoctorCities")}</Text>
            <Text style={[styles.p, { color: textColor }, isUrdu && styles.urduText]}>
              {displayCities.join(isUrdu ? "، " : ", ")}
            </Text>

            <Text style={[styles.subLabel, { color: muted, marginTop: 10 }, isUrdu && styles.urduText]}>{t("cropDoctorShops")}</Text>
            {displayShops.map((s, i) => (
              <Text key={i} style={[styles.p, { color: textColor }, isUrdu && styles.urduText]}>
                • {s}
              </Text>
            ))}

            <Text style={[styles.subLabel, { color: muted, marginTop: 10 }, isUrdu && styles.urduText]}>{t("cropDoctorOnline")}</Text>
            {disease.marketAvailability.onlineLinks.map((u, i) => (
              <TouchableOpacity key={i} onPress={() => openLink(u)} style={isUrdu && { alignSelf: "flex-end" }}>
                <Text style={styles.link}>{u}</Text>
              </TouchableOpacity>
            ))}
          </Section>

          <TouchableOpacity style={styles.waBtn} onPress={openWhatsApp}>
            <Text style={styles.waText}>{t("cropDoctorWhatsAppConsultation")}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() =>
              router.push(`/crop-doctor/${cropSlug}` as Href)
            }
          >
            <Text style={styles.secondaryBtnText}>{t("cropDoctorSearchAnother")}</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function Section({
  title,
  children,
  textColor,
  cardBg,
  cardBorder,
  isUrdu,
}: {
  title: string;
  children: React.ReactNode;
  textColor: string;
  cardBg: string;
  cardBorder: string;
  isUrdu: boolean;
}) {
  return (
    <View style={[styles.section, { backgroundColor: cardBg, borderColor: cardBorder }]}>
      <Text style={[styles.sectionTitle, { color: textColor }, isUrdu && styles.urduText]}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  heading: { fontSize: 24, fontWeight: "900" },
  headingUr: { fontSize: 18, fontWeight: "700", color: "#2E7D32", marginTop: 4, marginBottom: 12 },
  heroImage: {
    width: "100%",
    height: 220,
    borderRadius: 14,
    marginBottom: 16,
    backgroundColor: "#E8F5E9",
  },
  section: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 10,
    opacity: 0.85,
  },
  subLabel: { fontSize: 12, fontWeight: "700", marginBottom: 4 },
  p: { fontSize: 14, lineHeight: 21, marginBottom: 4 },
  chemBlock: {
    marginBottom: 14,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E0E0E0",
  },
  chemBlockLast: { borderBottomWidth: 0, marginBottom: 0, paddingBottom: 0 },
  chemTitle: { fontSize: 15, fontWeight: "800", marginBottom: 6 },
  waBtn: {
    backgroundColor: "#25D366",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 10,
  },
  waText: { color: "#FFF", fontSize: 16, fontWeight: "800" },
  secondaryBtn: {
    backgroundColor: "#2E7D32",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 24,
  },
  secondaryBtnText: { color: "#FFF", fontSize: 15, fontWeight: "800" },
  link: { color: "#1565C0", fontSize: 14, textDecorationLine: "underline", marginBottom: 6 },
  urduText: {
    textAlign: "right",
    writingDirection: "rtl",
    lineHeight: 22,
  },
  urduTextLeft: {
    textAlign: "left",
    lineHeight: 22,
  },
  chemRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 4,
    alignItems: "flex-start",
  },
  urduRow: {
    flexDirection: "row-reverse",
  },
  chemLabel: {
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 18,
  },
  chemValue: {
    fontSize: 13,
    lineHeight: 18,
    flex: 1,
    flexWrap: "wrap",
  },
});
