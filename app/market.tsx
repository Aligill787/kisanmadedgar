import { LinearGradient } from "expo-linear-gradient";
import { collection, onSnapshot } from "firebase/firestore";
import React, { useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { TranslationKey } from "../constants/translation";
import { useTranslation } from "../context/LanguageContext";
import { db } from "../firebase";

type MarketDoc = {
  id?: number;
  crop?: string;
  price?: string;
  unit?: string;
  trend?: string;
  change?: string;
};

type Trend = "up" | "down" | "stable";

function parseTrend(raw?: string): Trend {
  const x = (raw || "").toLowerCase().trim();
  if (x.includes("down") || x.includes("▼")) return "down";
  if (x.includes("up") || x.includes("▲")) return "up";
  if (x === "stable" || x.includes("flat") || x.includes("steady")) return "stable";
  return "stable";
}

type LocalRow = {
  id: number;
  cropKey: TranslationKey;
  price: string;
  unitKey: TranslationKey;
  trend: Trend;
  change: string;
};

const FALLBACK_ROWS: LocalRow[] = [
  { id: 1, cropKey: "marketCrop1", price: "3,900", unitKey: "marketUnit40kg", trend: "up", change: "+50" },
  { id: 2, cropKey: "marketCrop2", price: "8,500", unitKey: "marketUnit40kg", trend: "down", change: "-120" },
  { id: 3, cropKey: "marketCrop3", price: "450", unitKey: "marketUnit40kg", trend: "stable", change: "0" },
  { id: 4, cropKey: "marketCrop4", price: "9,200", unitKey: "marketUnit40kg", trend: "up", change: "+200" },
  { id: 5, cropKey: "marketCrop5", price: "2,500", unitKey: "marketUnitMaund", trend: "up", change: "+15" },
];

type DisplayRow =
  | { kind: "local"; row: LocalRow }
  | { kind: "cloud"; key: string; crop: string; price: string; unit: string; trend: Trend };

export default function Market() {
  const { t } = useTranslation();
  const [remote, setRemote] = useState<MarketDoc[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "market_prices"),
      (snap) => {
        const data = snap.docs.map((d) => d.data() as MarketDoc);
        data.sort((a, b) => (a.id ?? 0) - (b.id ?? 0));
        const usable = data.filter((x) => x.crop && x.price);
        setRemote(usable);
        setLoading(false);
      },
      (error) => {
        console.warn("market_prices snapshot error:", error);
        setRemote([]);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const rows: DisplayRow[] = useMemo(() => {
    if (remote && remote.length > 0) {
      return remote.map((r, idx) => ({
        kind: "cloud" as const,
        key: `cloud_${r.id ?? idx}`,
        crop: String(r.crop),
        price: String(r.price),
        unit: String(r.unit ?? "40kg"),
        trend: parseTrend(r.trend),
      }));
    }
    return FALLBACK_ROWS.map((row) => ({ kind: "local" as const, row }));
  }, [remote]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.summaryCard}>
          <LinearGradient colors={["#FBC02D", "#F9A825"]} style={styles.gradientHeader}>
            <Text style={styles.summaryTitle}>{t("marketTitle")}</Text>
            <Text style={styles.summaryDate}>{t("marketSubtitle")}</Text>
          </LinearGradient>
        </View>

        {loading ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color="#1B5E20" />
          </View>
        ) : (
          <>
            <View style={styles.tableHeader}>
              <Text style={[styles.columnLabel, { flex: 2 }]}>{t("marketColCrop")}</Text>
              <Text style={[styles.columnLabel, { flex: 1.5, textAlign: "right" }]}>
                {t("marketColRate")}
              </Text>
              <Text style={[styles.columnLabel, { flex: 1, textAlign: "right" }]}>
                {t("marketColTrend")}
              </Text>
            </View>

            {rows.map((item) =>
              item.kind === "cloud" ? (
                <TouchableOpacity key={item.key} style={styles.priceRow} activeOpacity={0.7}>
                  <View style={{ flex: 2 }}>
                    <Text style={styles.cropName}>{item.crop}</Text>
                    <Text style={styles.unitText}>
                      {t("marketPer")} {item.unit}
                    </Text>
                  </View>
                  <View style={{ flex: 1.5, alignItems: "flex-end" }}>
                    <Text style={styles.priceText}>Rs. {item.price}</Text>
                  </View>
                  <View style={{ flex: 1, alignItems: "flex-end" }}>
                    <TrendBadge trend={item.trend} />
                  </View>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity key={item.row.id} style={styles.priceRow} activeOpacity={0.7}>
                  <View style={{ flex: 2 }}>
                    <Text style={styles.cropName}>{t(item.row.cropKey)}</Text>
                    <Text style={styles.unitText}>
                      {t("marketPer")} {t(item.row.unitKey)}
                    </Text>
                  </View>
                  <View style={{ flex: 1.5, alignItems: "flex-end" }}>
                    <Text style={styles.priceText}>Rs. {item.row.price}</Text>
                  </View>
                  <View style={{ flex: 1, alignItems: "flex-end" }}>
                    <TrendBadge trend={item.row.trend} />
                  </View>
                </TouchableOpacity>
              )
            )}
          </>
        )}

        <View style={styles.infoBox}>
          <Text style={styles.infoText}>{t("marketNote")}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function TrendBadge({ trend }: { trend: Trend }) {
  return (
    <View
      style={[
        styles.trendBadge,
        {
          backgroundColor:
            trend === "up" ? "#E8F5E9" : trend === "down" ? "#FFEBEE" : "#F5F5F5",
        },
      ]}
    >
      <Text
        style={[
          styles.trendText,
          {
            color: trend === "up" ? "#2E7D32" : trend === "down" ? "#C62828" : "#757575",
          },
        ]}
      >
        {trend === "up" ? "▲" : trend === "down" ? "▼" : "●"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  loader: { paddingVertical: 24, alignItems: "center" },
  container: { flex: 1, backgroundColor: "#FFF" },
  scrollContent: { padding: 20 },
  summaryCard: {
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 25,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  gradientHeader: { padding: 25, alignItems: "center" },
  summaryTitle: { fontSize: 24, fontWeight: "900", color: "#1B5E20" },
  summaryDate: { fontSize: 12, color: "#1B5E20", opacity: 0.7, marginTop: 5, fontWeight: "600" },

  tableHeader: { flexDirection: "row", paddingHorizontal: 10, marginBottom: 15 },
  columnLabel: { fontSize: 11, fontWeight: "900", color: "#999", letterSpacing: 1 },

  priceRow: {
    flexDirection: "row",
    backgroundColor: "#F9F9F9",
    padding: 18,
    borderRadius: 15,
    marginBottom: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  cropName: { fontSize: 16, fontWeight: "800", color: "#333" },
  unitText: { fontSize: 12, color: "#777", marginTop: 2 },
  priceText: { fontSize: 18, fontWeight: "900", color: "#1B5E20" },

  trendBadge: {
    width: 35,
    height: 35,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  trendText: { fontSize: 14, fontWeight: "bold" },

  infoBox: {
    marginTop: 20,
    padding: 20,
    backgroundColor: "#F1F8E9",
    borderRadius: 15,
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: "#1B5E20",
  },
  infoText: { fontSize: 13, color: "#1B5E20", lineHeight: 18, fontStyle: "italic", textAlign: "center" },
});
