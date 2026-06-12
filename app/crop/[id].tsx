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
  intro?: string;
  basicInfo?: { englishName?: string; urduName?: string; scientificName?: string; family?: string };
  importance?: string[];
  climate?: string[];
  soil?: string[];
  stages?: string[];
  sowingTime?: string;
  harvestingTime?: string;
  commonDiseases?: string[];
  uses?: string[];
  nutrition?: string[];
  productionAreas?: string[];
  productionNote?: string;
};

function cropKey(
  id: CropId,
  part: "name" | "time" | "water" | "fertilizer" | "diseases" | "yield" | "tip"
): TranslationKey {
  return `crop_${id}_${part}` as TranslationKey;
}

export default function CropDetailScreen() {
  const { t } = useTranslation();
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
          <Text style={styles.paragraph}>Loading crop details...</Text>
        ) : remoteCrop ? (
          remoteCrop.basicInfo || remoteCrop.importance || remoteCrop.stages ? (
            <View style={styles.card}>
              <Text style={styles.name}>{remoteCrop.infoTitle || remoteCrop.name || t("titleCrop")}</Text>
              {remoteCrop.intro ? <Text style={styles.paragraph}>{remoteCrop.intro}</Text> : null}

              {remoteCrop.basicInfo ? (
                <>
                  <SectionTitle title={t("wheatBasicTitle")} />
                  <Row label={t("wheatEnglishName")} value={remoteCrop.basicInfo.englishName || "-"} />
                  <Row label={t("wheatUrduName")} value={remoteCrop.basicInfo.urduName || "-"} />
                  <Row label={t("wheatScientificName")} value={remoteCrop.basicInfo.scientificName || "-"} />
                  <Row label={t("wheatFamily")} value={remoteCrop.basicInfo.family || "-"} />
                </>
              ) : null}

              <RenderList title={t("wheatImportanceTitle")} items={remoteCrop.importance} />
              <RenderList title={t("wheatClimateTitle")} items={remoteCrop.climate} />
              <RenderList title={t("wheatSoilTitle")} items={remoteCrop.soil} />
              <RenderList title={t("wheatStagesTitle")} items={remoteCrop.stages} numbered />

              {remoteCrop.sowingTime ? (
                <>
                  <SectionTitle title={t("wheatSowingTitle")} />
                  <Bullet text={remoteCrop.sowingTime} />
                </>
              ) : null}

              {remoteCrop.harvestingTime ? (
                <>
                  <SectionTitle title={t("wheatHarvestTitle")} />
                  <Bullet text={remoteCrop.harvestingTime} />
                </>
              ) : null}

              <RenderList title={t("wheatDiseaseTitle")} items={remoteCrop.commonDiseases} />
              <RenderList title={t("wheatUsesTitle")} items={remoteCrop.uses} />
              <RenderList title={t("wheatNutritionTitle")} items={remoteCrop.nutrition} />

              {remoteCrop.productionAreas?.length ? (
                <>
                  <SectionTitle title={t("wheatProductionTitle")} />
                  {remoteCrop.productionAreas.map((item, index) => (
                    <Bullet key={`${item}_${index}`} text={item} />
                  ))}
                  {remoteCrop.productionNote ? <Text style={styles.note}>{remoteCrop.productionNote}</Text> : null}
                </>
              ) : null}
            </View>
          ) : (
            <View style={styles.card}>
              <Text style={styles.name}>{remoteCrop.name || t("titleCrop")}</Text>
              <Row label={`📅 ${t("cropLabelPlanting")}`} value={remoteCrop.time || "-"} />
              <Row label={`💧 ${t("cropLabelWater")}`} value={remoteCrop.water || "-"} />
              <Row label={`🧪 ${t("cropLabelFertilizer")}`} value={remoteCrop.fertilizer || "-"} />
              <Row label={`🦠 ${t("cropLabelDiseases")}`} value={remoteCrop.diseases || "-"} />
              <Row label={`📊 ${t("cropLabelYield")}`} value={remoteCrop.yield || "-"} />
              <Row label={`💡 ${t("cropLabelTip")}`} value={remoteCrop.tip || "-"} />
            </View>
          )
        ) : fallbackId === "r1" ? (
          <View style={styles.card}>
            <Text style={styles.name}>{t("wheatInfoTitle")}</Text>
            <Text style={styles.paragraph}>{t("wheatIntro")}</Text>

            <SectionTitle title={t("wheatBasicTitle")} />
            <Row label={t("wheatEnglishName")} value={t("wheatEnglishNameValue")} />
            <Row label={t("wheatUrduName")} value={t("wheatUrduNameValue")} />
            <Row label={t("wheatScientificName")} value={t("wheatScientificNameValue")} />
            <Row label={t("wheatFamily")} value={t("wheatFamilyValue")} />

            <SectionTitle title={t("wheatImportanceTitle")} />
            <Bullet text={t("wheatImportance1")} />
            <Bullet text={t("wheatImportance2")} />
            <Bullet text={t("wheatImportance3")} />
            <Bullet text={t("wheatImportance4")} />

            <SectionTitle title={t("wheatClimateTitle")} />
            <Bullet text={t("wheatClimate1")} />
            <Bullet text={t("wheatClimate2")} />
            <Bullet text={t("wheatClimate3")} />

            <SectionTitle title={t("wheatSoilTitle")} />
            <Bullet text={t("wheatSoil1")} />
            <Bullet text={t("wheatSoil2")} />
            <Bullet text={t("wheatSoil3")} />

            <SectionTitle title={t("wheatStagesTitle")} />
            <Numbered text={t("wheatStage1")} index={1} />
            <Numbered text={t("wheatStage2")} index={2} />
            <Numbered text={t("wheatStage3")} index={3} />
            <Numbered text={t("wheatStage4")} index={4} />
            <Numbered text={t("wheatStage5")} index={5} />
            <Numbered text={t("wheatStage6")} index={6} />

            <SectionTitle title={t("wheatSowingTitle")} />
            <Bullet text={t("wheatSowingValue")} />

            <SectionTitle title={t("wheatHarvestTitle")} />
            <Bullet text={t("wheatHarvestValue")} />

            <SectionTitle title={t("wheatDiseaseTitle")} />
            <Bullet text={t("wheatDisease1")} />
            <Bullet text={t("wheatDisease2")} />
            <Bullet text={t("wheatDisease3")} />

            <SectionTitle title={t("wheatUsesTitle")} />
            <Bullet text={t("wheatUse1")} />
            <Bullet text={t("wheatUse2")} />
            <Bullet text={t("wheatUse3")} />
            <Bullet text={t("wheatUse4")} />

            <SectionTitle title={t("wheatNutritionTitle")} />
            <Text style={styles.paragraph}>{t("wheatNutritionIntro")}</Text>
            <Bullet text={t("wheatNutrition1")} />
            <Bullet text={t("wheatNutrition2")} />
            <Bullet text={t("wheatNutrition3")} />
            <Bullet text={t("wheatNutrition4")} />
            <Bullet text={t("wheatNutrition5")} />

            <SectionTitle title={t("wheatProductionTitle")} />
            <Text style={styles.paragraph}>{t("wheatProductionIntro")}</Text>
            <Bullet text={t("wheatProduction1")} />
            <Bullet text={t("wheatProduction2")} />
            <Bullet text={t("wheatProduction3")} />
            <Text style={styles.note}>{t("wheatProductionNote")}</Text>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.name}>{fallbackId ? t(cropKey(fallbackId, "name")) : t("titleCrop")}</Text>

            {fallbackId ? (
              <>
                <Row label={`📅 ${t("cropLabelPlanting")}`} value={t(cropKey(fallbackId, "time"))} />
                <Row label={`💧 ${t("cropLabelWater")}`} value={t(cropKey(fallbackId, "water"))} />
                <Row label={`🧪 ${t("cropLabelFertilizer")}`} value={t(cropKey(fallbackId, "fertilizer"))} />
                <Row label={`🦠 ${t("cropLabelDiseases")}`} value={t(cropKey(fallbackId, "diseases"))} />
                <Row label={`📊 ${t("cropLabelYield")}`} value={t(cropKey(fallbackId, "yield"))} />
                <Row label={`💡 ${t("cropLabelTip")}`} value={t(cropKey(fallbackId, "tip"))} />
              </>
            ) : null}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

function SectionTitle({ title }: { title: string }) {
  return <Text style={styles.sectionTitle}>{title}</Text>;
}

function Bullet({ text }: { text: string }) {
  return <Text style={styles.bullet}>• {text}</Text>;
}

function Numbered({ text, index }: { text: string; index: number }) {
  return <Text style={styles.bullet}>{index}. {text}</Text>;
}

function RenderList({
  title,
  items,
  numbered,
}: {
  title: string;
  items?: string[];
  numbered?: boolean;
}) {
  if (!items || items.length === 0) return null;
  return (
    <>
      <SectionTitle title={title} />
      {items.map((item, index) =>
        numbered ? (
          <Numbered key={`${item}_${index}`} text={item} index={index + 1} />
        ) : (
          <Bullet key={`${item}_${index}`} text={item} />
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
});
