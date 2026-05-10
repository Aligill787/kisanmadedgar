import { collection, getDocs } from "firebase/firestore";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import type { TranslationKey } from "../constants/translation";
import { db } from "../firebase";
import { useTranslation } from "../context/LanguageContext";

type SeasonalAdviceDoc = {
  id?: number;
  title?: string;
  season?: string;
  crops?: string;
  action?: string;
  icon?: string;
};

const CARD_COLORS = ["#E8F5E9", "#FFFDE7", "#E3F2FD", "#FCE4EC", "#E8F5E9"];

const STATIC_SECTIONS: {
  id: number;
  titleKey: TranslationKey;
  tipKeys: TranslationKey[];
  icon: string;
  color: string;
}[] = [
  {
    id: 1,
    titleKey: "advice1Title",
    tipKeys: ["advice11", "advice12", "advice13"],
    icon: "🌱",
    color: "#E8F5E9",
  },
  {
    id: 2,
    titleKey: "advice2Title",
    tipKeys: ["advice21", "advice22", "advice23"],
    icon: "🌾",
    color: "#FFFDE7",
  },
  {
    id: 3,
    titleKey: "advice3Title",
    tipKeys: ["advice31", "advice32", "advice33"],
    icon: "🚜",
    color: "#E3F2FD",
  },
];

export default function Advice() {
  const { t } = useTranslation();
  const [remote, setRemote] = useState<SeasonalAdviceDoc[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const snap = await getDocs(collection(db, "seasonal_advice"));
        const data = snap.docs.map((d) => d.data() as SeasonalAdviceDoc);
        data.sort((a, b) => (a.id ?? 0) - (b.id ?? 0));
        const ok = data.filter((x) => x.title && x.action);
        if (alive) setRemote(ok);
      } catch (e) {
        console.warn("seasonal_advice fetch:", e);
        if (alive) setRemote([]);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const useCloud = remote && remote.length > 0;

  const cloudBlocks = useMemo(() => {
    if (!useCloud || !remote) return [];
    return remote.map((a, idx) => ({
      key: `adv_${a.id ?? idx}`,
      icon: a.icon ?? "🌾",
      title: String(a.title),
      season: a.season ? String(a.season) : "",
      crops: a.crops ? String(a.crops) : "",
      action: String(a.action),
      color: CARD_COLORS[idx % CARD_COLORS.length],
    }));
  }, [remote, useCloud]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.topBanner}>
          <Text style={styles.bannerTitle}>{t("adviceBannerTitle")}</Text>
          <Text style={styles.bannerSub}>{t("adviceBannerSub")}</Text>
        </View>

        {loading ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color="#1B5E20" />
          </View>
        ) : useCloud ? (
          cloudBlocks.map((item) => (
            <View key={item.key} style={styles.sectionCard}>
              <View style={[styles.cardHeader, { backgroundColor: item.color }]}>
                <Text style={styles.headerIcon}>{item.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.headerText}>{item.title}</Text>
                  {item.season ? (
                    <View style={styles.seasonBadgeWrap}>
                      <Text style={styles.seasonBadgeText}>{item.season}</Text>
                    </View>
                  ) : null}
                </View>
              </View>
              <View style={styles.cardBody}>
                {item.crops ? (
                  <Text style={styles.cropsLine}>
                    <Text style={styles.labelSmall}>{t("adviceFbCrops")} </Text>
                    {item.crops}
                  </Text>
                ) : null}
                <Text style={styles.actionText}>{item.action}</Text>
              </View>
            </View>
          ))
        ) : (
          STATIC_SECTIONS.map((item) => (
            <View key={item.id} style={styles.sectionCard}>
              <View style={[styles.cardHeader, { backgroundColor: item.color }]}>
                <Text style={styles.headerIcon}>{item.icon}</Text>
                <Text style={styles.headerText}>{t(item.titleKey)}</Text>
              </View>
              <View style={styles.cardBody}>
                {item.tipKeys.map((key) => (
                  <View key={key} style={styles.tipRow}>
                    <View style={styles.checkCircle}>
                      <Text style={styles.checkText}>✓</Text>
                    </View>
                    <Text style={styles.tipText}>{t(key)}</Text>
                  </View>
                ))}
              </View>
            </View>
          ))
        )}

        <LinearGradient colors={["#FBC02D", "#FFA000"]} style={styles.expertNote}>
          <Text style={styles.noteEmoji}>💡</Text>
          <Text style={styles.noteText}>{t("adviceFooter")}</Text>
        </LinearGradient>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loader: { paddingVertical: 32, alignItems: "center" },
  container: { flex: 1, backgroundColor: "#F5F7F5" },
  scrollContent: { padding: 20 },
  topBanner: { marginBottom: 25, paddingLeft: 10 },
  bannerTitle: { fontSize: 26, fontWeight: "900", color: "#1B5E20" },
  bannerSub: { fontSize: 14, color: "#666", marginTop: 4 },

  sectionCard: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    marginBottom: 25,
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  headerIcon: { fontSize: 24, marginRight: 12 },
  headerText: { fontSize: 18, fontWeight: "800", color: "#333", flex: 1 },
  seasonBadgeWrap: {
    marginTop: 6,
    alignSelf: "flex-start",
    backgroundColor: "rgba(25,118,210,0.15)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  seasonBadgeText: { fontSize: 11, fontWeight: "800", color: "#1565C0" },
  cardBody: { padding: 15 },
  labelSmall: { fontWeight: "800", color: "#1B5E20" },
  cropsLine: { fontSize: 14, color: "#444", marginBottom: 12, lineHeight: 20 },
  actionText: { fontSize: 15, color: "#333", lineHeight: 22, fontWeight: "500" },

  tipRow: { flexDirection: "row", marginBottom: 15, alignItems: "flex-start" },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#1B5E20",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    marginTop: 2,
  },
  checkText: { color: "#FFF", fontSize: 12, fontWeight: "bold" },
  tipText: { flex: 1, fontSize: 14, color: "#444", lineHeight: 20, fontWeight: "500" },

  expertNote: {
    flexDirection: "row",
    padding: 20,
    borderRadius: 15,
    alignItems: "center",
    marginTop: 10,
  },
  noteEmoji: { fontSize: 30, marginRight: 15 },
  noteText: { flex: 1, color: "#1B5E20", fontWeight: "800", fontSize: 14 },
});
