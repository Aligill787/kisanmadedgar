import { Stack, useLocalSearchParams } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import React, { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { TranslationKey } from "../../constants/translation";
import { useTranslation } from "../../context/LanguageContext";
import { db } from "../../firebase";

type CropId = "r1" | "r2" | "r3" | "r4" | "k1" | "k2" | "k3" | "k4" | "k5";

const validIds: CropId[] = ["r1", "r2", "r3", "r4", "k1", "k2", "k3", "k4", "k5"];

type CropDoc = {
  id?: string;
  name?: string;
  time?: string;
  water?: string;
  fertilizer?: string;
  diseases?: string;
  yield?: string;
  tip?: string;
  infoTitle?: string;
  infoTitleUrdu?: string;
  intro?: string;
  introUrdu?: string;
  basicInfo?: { englishName?: string; urduName?: string; scientificName?: string; family?: string };
  importance?: string[];
  importanceUrdu?: string[];
  importanceTitle?: string;
  importanceTitleUrdu?: string;
  climate?: string[];
  climateUrdu?: string[];
  soil?: string[];
  soilUrdu?: string[];
  stages?: string[];
  stagesUrdu?: string[];
  stagesTitle?: string;
  stagesTitleUrdu?: string;
  sowingTime?: string;
  sowingTimeUrdu?: string;
  harvestingTime?: string;
  harvestingTimeUrdu?: string;
  commonDiseases?: string[];
  commonDiseasesUrdu?: string[];
  uses?: string[];
  usesUrdu?: string[];
  nutrition?: string[];
  nutritionUrdu?: string[];
  productionAreas?: string[];
  productionAreasUrdu?: string[];
  productionTitle?: string;
  productionTitleUrdu?: string;
  productionNote?: string;
  productionNoteUrdu?: string;
};

function cropKey(
  id: CropId,
  part: "name" | "time" | "water" | "fertilizer" | "diseases" | "yield" | "tip"
): TranslationKey {
  return `crop_${id}_${part}` as TranslationKey;
}

function getCropDetailKey(id: CropId, key: string): TranslationKey {
  if (id === "r1") {
    const map: Record<string, string> = {
      infoTitle: "wheatInfoTitle",
      intro: "wheatIntro",
      englishNameValue: "wheatEnglishNameValue",
      urduNameValue: "wheatUrduNameValue",
      scientificNameValue: "wheatScientificNameValue",
      familyValue: "wheatFamilyValue",
      importanceTitle: "wheatImportanceTitle",
      importance1: "wheatImportance1",
      importance2: "wheatImportance2",
      importance3: "wheatImportance3",
      importance4: "wheatImportance4",
      climateTitle: "wheatClimateTitle",
      climate1: "wheatClimate1",
      climate2: "wheatClimate2",
      climate3: "wheatClimate3",
      soilTitle: "wheatSoilTitle",
      soil1: "wheatSoil1",
      soil2: "wheatSoil2",
      soil3: "wheatSoil3",
      stagesTitle: "wheatStagesTitle",
      stage1: "wheatStage1",
      stage2: "wheatStage2",
      stage3: "wheatStage3",
      stage4: "wheatStage4",
      stage5: "wheatStage5",
      stage6: "wheatStage6",
      sowingTitle: "wheatSowingTitle",
      sowingValue: "wheatSowingValue",
      harvestTitle: "wheatHarvestTitle",
      harvestValue: "wheatHarvestValue",
      diseaseTitle: "wheatDiseaseTitle",
      disease1: "wheatDisease1",
      disease2: "wheatDisease2",
      disease3: "wheatDisease3",
      usesTitle: "wheatUsesTitle",
      use1: "wheatUse1",
      use2: "wheatUse2",
      use3: "wheatUse3",
      use4: "wheatUse4",
      nutritionTitle: "wheatNutritionTitle",
      nutritionIntro: "wheatNutritionIntro",
      nutrition1: "wheatNutrition1",
      nutrition2: "wheatNutrition2",
      nutrition3: "wheatNutrition3",
      nutrition4: "wheatNutrition4",
      nutrition5: "wheatNutrition5",
      productionTitle: "wheatProductionTitle",
      productionIntro: "wheatProductionIntro",
      production1: "wheatProduction1",
      production2: "wheatProduction2",
      production3: "wheatProduction3",
      productionNote: "wheatProductionNote"
    };
    return (map[key] || key) as TranslationKey;
  }
  return `crop_${id}_${key}` as TranslationKey;
}

export default function CropDetailScreen() {
  const { t, language } = useTranslation();
  const params = useLocalSearchParams<{ id?: string }>();
  const routeId = String(params.id || "");
  const [remoteCrop, setRemoteCrop] = useState<CropDoc | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const snap = await getDoc(doc(db, "crops", routeId));
        if (alive && snap.exists()) {
          setRemoteCrop(snap.data() as CropDoc);
        }
      } catch (error) {
        console.warn("crop detail fetch:", error);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [routeId]);

  const fallbackId = useMemo(() => {
    if (validIds.includes(routeId as CropId)) return routeId as CropId;
    return null;
  }, [routeId]);

  const isValid = !!remoteCrop || !!fallbackId;
  const isUrdu = language === "ur";

  // Resolve remote crop bilingual fields
  const displayIntro = isUrdu ? remoteCrop?.introUrdu || remoteCrop?.intro : remoteCrop?.intro;
  const displayImportance = isUrdu ? remoteCrop?.importanceUrdu || remoteCrop?.importance : remoteCrop?.importance;
  const displayClimate = isUrdu ? remoteCrop?.climateUrdu || remoteCrop?.climate : remoteCrop?.climate;
  const displaySoil = isUrdu ? remoteCrop?.soilUrdu || remoteCrop?.soil : remoteCrop?.soil;
  const displayStages = isUrdu ? remoteCrop?.stagesUrdu || remoteCrop?.stages : remoteCrop?.stages;
  const displaySowingTime = isUrdu ? remoteCrop?.sowingTimeUrdu || remoteCrop?.sowingTime : remoteCrop?.sowingTime;
  const displayHarvestingTime = isUrdu ? remoteCrop?.harvestingTimeUrdu || remoteCrop?.harvestingTime : remoteCrop?.harvestingTime;
  const displayCommonDiseases = isUrdu ? remoteCrop?.commonDiseasesUrdu || remoteCrop?.commonDiseases : remoteCrop?.commonDiseases;
  const displayUses = isUrdu ? remoteCrop?.usesUrdu || remoteCrop?.uses : remoteCrop?.uses;
  const displayNutrition = isUrdu ? remoteCrop?.nutritionUrdu || remoteCrop?.nutrition : remoteCrop?.nutrition;
  const displayProductionAreas = isUrdu ? remoteCrop?.productionAreasUrdu || remoteCrop?.productionAreas : remoteCrop?.productionAreas;
  const displayProductionNote = isUrdu ? remoteCrop?.productionNoteUrdu || remoteCrop?.productionNote : remoteCrop?.productionNote;

  if (!isValid) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ title: t("titleCrop") }} />
        <View style={styles.notFoundBox}>
          <Text style={styles.notFoundText}>Crop not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: remoteCrop?.name || (fallbackId ? t(cropKey(fallbackId, "name")) : t("titleCrop")),
        }}
      />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {loading ? (
          <Text style={[styles.paragraph, isUrdu && styles.urduText]}>Loading crop details...</Text>
        ) : remoteCrop ? (
          remoteCrop.basicInfo || remoteCrop.importance || remoteCrop.stages ? (
            <View style={styles.card}>
              <Text style={[styles.name, isUrdu && styles.urduText]}>
                {isUrdu
                  ? (remoteCrop.infoTitleUrdu || remoteCrop.name || t("titleCrop"))
                  : (remoteCrop.infoTitle || remoteCrop.name || t("titleCrop"))}
              </Text>
              {displayIntro ? <Text style={[styles.paragraph, isUrdu && styles.urduText]}>{displayIntro}</Text> : null}

              {remoteCrop.basicInfo ? (
                <>
                  <SectionTitle title={t("wheatBasicTitle")} isUrdu={isUrdu} />
                  <Row label={t("wheatEnglishName")} value={remoteCrop.basicInfo.englishName || "-"} isUrdu={isUrdu} />
                  <Row label={t("wheatUrduName")} value={remoteCrop.basicInfo.urduName || "-"} isUrdu={isUrdu} />
                  <Row label={t("wheatScientificName")} value={remoteCrop.basicInfo.scientificName || "-"} isUrdu={isUrdu} />
                  <Row label={t("wheatFamily")} value={remoteCrop.basicInfo.family || "-"} isUrdu={isUrdu} />
                </>
              ) : null}

              <RenderList title={isUrdu ? (remoteCrop.importanceTitleUrdu || t(getCropDetailKey(fallbackId || "r1", "importanceTitle"))) : (remoteCrop.importanceTitle || t(getCropDetailKey(fallbackId || "r1", "importanceTitle")))} items={displayImportance} isUrdu={isUrdu} />
              <RenderList title={t("wheatClimateTitle")} items={displayClimate} isUrdu={isUrdu} />
              <RenderList title={t("wheatSoilTitle")} items={displaySoil} isUrdu={isUrdu} />
              <RenderList title={isUrdu ? (remoteCrop.stagesTitleUrdu || t(getCropDetailKey(fallbackId || "r1", "stagesTitle"))) : (remoteCrop.stagesTitle || t(getCropDetailKey(fallbackId || "r1", "stagesTitle")))} items={displayStages} numbered isUrdu={isUrdu} />

              {displaySowingTime ? (
                <>
                  <SectionTitle title={t("wheatSowingTitle")} isUrdu={isUrdu} />
                  <Bullet text={displaySowingTime} isUrdu={isUrdu} />
                </>
              ) : null}

              {displayHarvestingTime ? (
                <>
                  <SectionTitle title={t("wheatHarvestTitle")} isUrdu={isUrdu} />
                  <Bullet text={displayHarvestingTime} isUrdu={isUrdu} />
                </>
              ) : null}

              <RenderList title={isUrdu ? (remoteCrop.commonDiseasesUrdu?.[0] ? "عام بیماریاں" : t(getCropDetailKey(fallbackId || "r1", "diseaseTitle"))) : t(getCropDetailKey(fallbackId || "r1", "diseaseTitle"))} items={displayCommonDiseases} isUrdu={isUrdu} />
              <RenderList title={isUrdu ? (remoteCrop.usesUrdu?.[0] ? "استعمالات" : t(getCropDetailKey(fallbackId || "r1", "usesTitle"))) : t(getCropDetailKey(fallbackId || "r1", "usesTitle"))} items={displayUses} isUrdu={isUrdu} />
              <RenderList title={t("wheatNutritionTitle")} items={displayNutrition} isUrdu={isUrdu} />

              {displayProductionAreas?.length ? (
                <>
                  <SectionTitle title={isUrdu ? (remoteCrop.productionTitleUrdu || t(getCropDetailKey(fallbackId || "r1", "productionTitle"))) : t(getCropDetailKey(fallbackId || "r1", "productionTitle"))} isUrdu={isUrdu} />
                  {displayProductionAreas.map((item, index) => (
                    <Bullet key={`${item}_${index}`} text={item} isUrdu={isUrdu} />
                  ))}
                  {displayProductionNote ? <Text style={[styles.note, isUrdu && styles.urduText]}>{displayProductionNote}</Text> : null}
                </>
              ) : null}
            </View>
          ) : (
            <View style={styles.card}>
              <Text style={[styles.name, isUrdu && styles.urduText]}>{remoteCrop.name || t("titleCrop")}</Text>
              <Row label={`📅 ${t("cropLabelPlanting")}`} value={remoteCrop.time || "-"} isUrdu={isUrdu} />
              <Row label={`💧 ${t("cropLabelWater")}`} value={remoteCrop.water || "-"} isUrdu={isUrdu} />
              <Row label={`🧪 ${t("cropLabelFertilizer")}`} value={remoteCrop.fertilizer || "-"} isUrdu={isUrdu} />
              <Row label={`🦠 ${t("cropLabelDiseases")}`} value={remoteCrop.diseases || "-"} isUrdu={isUrdu} />
              <Row label={`📊 ${t("cropLabelYield")}`} value={remoteCrop.yield || "-"} isUrdu={isUrdu} />
              <Row label={`💡 ${t("cropLabelTip")}`} value={remoteCrop.tip || "-"} isUrdu={isUrdu} />
            </View>
          )
        ) : fallbackId ? (
          <View style={styles.card}>
            <Text style={[styles.name, isUrdu && styles.urduText]}>
              {t(getCropDetailKey(fallbackId, "infoTitle"))}
            </Text>
            <Text style={[styles.paragraph, isUrdu && styles.urduText]}>
              {t(getCropDetailKey(fallbackId, "intro"))}
            </Text>

            <SectionTitle title={t("wheatBasicTitle")} isUrdu={isUrdu} />
            <Row label={t("wheatEnglishName")} value={t(getCropDetailKey(fallbackId, "englishNameValue"))} isUrdu={isUrdu} />
            <Row label={t("wheatUrduName")} value={t(getCropDetailKey(fallbackId, "urduNameValue"))} isUrdu={isUrdu} />
            <Row label={t("wheatScientificName")} value={t(getCropDetailKey(fallbackId, "scientificNameValue"))} isUrdu={isUrdu} />
            <Row label={t("wheatFamily")} value={t(getCropDetailKey(fallbackId, "familyValue"))} isUrdu={isUrdu} />

            <SectionTitle title={t(getCropDetailKey(fallbackId, "importanceTitle"))} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "importance1"))} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "importance2"))} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "importance3"))} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "importance4"))} isUrdu={isUrdu} />

            <SectionTitle title={t("wheatClimateTitle")} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "climate1"))} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "climate2"))} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "climate3"))} isUrdu={isUrdu} />

            <SectionTitle title={t("wheatSoilTitle")} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "soil1"))} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "soil2"))} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "soil3"))} isUrdu={isUrdu} />

            <SectionTitle title={t(getCropDetailKey(fallbackId, "stagesTitle"))} isUrdu={isUrdu} />
            <Numbered text={t(getCropDetailKey(fallbackId, "stage1"))} index={1} isUrdu={isUrdu} />
            <Numbered text={t(getCropDetailKey(fallbackId, "stage2"))} index={2} isUrdu={isUrdu} />
            <Numbered text={t(getCropDetailKey(fallbackId, "stage3"))} index={3} isUrdu={isUrdu} />
            <Numbered text={t(getCropDetailKey(fallbackId, "stage4"))} index={4} isUrdu={isUrdu} />
            <Numbered text={t(getCropDetailKey(fallbackId, "stage5"))} index={5} isUrdu={isUrdu} />
            <Numbered text={t(getCropDetailKey(fallbackId, "stage6"))} index={6} isUrdu={isUrdu} />

            <SectionTitle title={t("wheatSowingTitle")} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "sowingValue"))} isUrdu={isUrdu} />

            <SectionTitle title={t("wheatHarvestTitle")} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "harvestValue"))} isUrdu={isUrdu} />

            <SectionTitle title={t(getCropDetailKey(fallbackId, "diseaseTitle"))} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "disease1"))} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "disease2"))} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "disease3"))} isUrdu={isUrdu} />

            <SectionTitle title={t(getCropDetailKey(fallbackId, "usesTitle"))} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "use1"))} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "use2"))} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "use3"))} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "use4"))} isUrdu={isUrdu} />

            <SectionTitle title={t("wheatNutritionTitle")} isUrdu={isUrdu} />
            <Text style={[styles.paragraph, isUrdu && styles.urduText]}>
              {t(getCropDetailKey(fallbackId, "nutritionIntro"))}
            </Text>
            <Bullet text={t(getCropDetailKey(fallbackId, "nutrition1"))} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "nutrition2"))} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "nutrition3"))} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "nutrition4"))} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "nutrition5"))} isUrdu={isUrdu} />

            <SectionTitle title={t(getCropDetailKey(fallbackId, "productionTitle"))} isUrdu={isUrdu} />
            <Text style={[styles.paragraph, isUrdu && styles.urduText]}>
              {t(getCropDetailKey(fallbackId, "productionIntro"))}
            </Text>
            <Bullet text={t(getCropDetailKey(fallbackId, "production1"))} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "production2"))} isUrdu={isUrdu} />
            <Bullet text={t(getCropDetailKey(fallbackId, "production3"))} isUrdu={isUrdu} />
            <Text style={[styles.note, isUrdu && styles.urduText]}>{t(getCropDetailKey(fallbackId, "productionNote"))}</Text>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={[styles.name, isUrdu && styles.urduText]}>{fallbackId ? t(cropKey(fallbackId, "name")) : t("titleCrop")}</Text>

            {fallbackId ? (
              <>
                <Row label={`📅 ${t("cropLabelPlanting")}`} value={t(cropKey(fallbackId, "time"))} isUrdu={isUrdu} />
                <Row label={`💧 ${t("cropLabelWater")}`} value={t(cropKey(fallbackId, "water"))} isUrdu={isUrdu} />
                <Row label={`🧪 ${t("cropLabelFertilizer")}`} value={t(cropKey(fallbackId, "fertilizer"))} isUrdu={isUrdu} />
                <Row label={`🦠 ${t("cropLabelDiseases")}`} value={t(cropKey(fallbackId, "diseases"))} isUrdu={isUrdu} />
                <Row label={`📊 ${t("cropLabelYield")}`} value={t(cropKey(fallbackId, "yield"))} isUrdu={isUrdu} />
                <Row label={`💡 ${t("cropLabelTip")}`} value={t(cropKey(fallbackId, "tip"))} isUrdu={isUrdu} />
              </>
            ) : null}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value, isUrdu }: { label: string; value: string; isUrdu?: boolean }) {
  return (
    <View style={[styles.row, isUrdu && { alignItems: "flex-end" }]}>
      <Text style={[styles.label, isUrdu && styles.urduText]}>{label}</Text>
      <Text style={[styles.value, isUrdu && styles.urduText]}>{value}</Text>
    </View>
  );
}

function SectionTitle({ title, isUrdu }: { title: string; isUrdu?: boolean }) {
  return <Text style={[styles.sectionTitle, isUrdu && styles.urduText]}>{title}</Text>;
}

function Bullet({ text, isUrdu }: { text: string; isUrdu?: boolean }) {
  return <Text style={[styles.bullet, isUrdu && styles.urduText]}>• {text}</Text>;
}

function Numbered({ text, index, isUrdu }: { text: string; index: number; isUrdu?: boolean }) {
  return <Text style={[styles.bullet, isUrdu && styles.urduText]}>{index}. {text}</Text>;
}

function RenderList({
  title,
  items,
  numbered,
  isUrdu,
}: {
  title: string;
  items?: string[];
  numbered?: boolean;
  isUrdu?: boolean;
}) {
  if (!items || items.length === 0) return null;
  return (
    <>
      <SectionTitle title={title} isUrdu={isUrdu} />
      {items.map((item, index) =>
        numbered ? (
          <Numbered key={`${item}_${index}`} text={item} index={index + 1} isUrdu={isUrdu} />
        ) : (
          <Bullet key={`${item}_${index}`} text={item} isUrdu={isUrdu} />
        )
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },
  scrollContent: { padding: 16, paddingBottom: 30 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E8F5E9",
  },
  name: {
    fontSize: 24,
    fontWeight: "900",
    color: "#1B5E20",
    marginBottom: 14,
  },
  row: {
    marginBottom: 12,
    backgroundColor: "#F9FBF9",
    borderRadius: 10,
    padding: 10,
  },
  label: {
    fontSize: 12,
    fontWeight: "800",
    color: "#2E7D32",
    marginBottom: 4,
  },
  value: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#1B5E20",
    marginTop: 10,
    marginBottom: 6,
  },
  bullet: {
    fontSize: 14,
    color: "#333",
    lineHeight: 21,
    marginBottom: 3,
  },
  paragraph: {
    fontSize: 14,
    color: "#333",
    lineHeight: 21,
    marginBottom: 8,
  },
  note: {
    fontSize: 14,
    color: "#1B5E20",
    lineHeight: 21,
    marginTop: 4,
    fontWeight: "700",
  },
  notFoundBox: { flex: 1, justifyContent: "center", alignItems: "center" },
  notFoundText: { fontSize: 16, color: "#666", fontWeight: "700" },
  urduText: {
    textAlign: "right",
    writingDirection: "rtl",
    lineHeight: 22,
  },
});
