import { LinearGradient } from "expo-linear-gradient";
import { Link } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTranslation } from "../context/LanguageContext";

export default function ModalScreen() {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <LinearGradient colors={["#E8F5E9", "#FFFFFF"]} style={styles.infoCard}>
          <Text style={styles.appTitle}>{t("modalAppTitle")}</Text>
          <Text style={styles.version}>{t("modalVersion")}</Text>
        </LinearGradient>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("modalMissionTitle")}</Text>
          <Text style={styles.description}>{t("modalMissionBody")}</Text>
        </View>

        <View style={styles.uniCard}>
          <Text style={styles.uniText}>{t("modalDevelopedBy")}</Text>
          <Text style={styles.mnsuam}>{t("modalUni")}</Text>
        </View>

        <Link href="/" dismissTo asChild>
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>{t("modalReturn")}</Text>
          </TouchableOpacity>
        </Link>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },
  scrollContent: { padding: 20, alignItems: "center" },
  infoCard: {
    width: "100%",
    padding: 25,
    borderRadius: 20,
    alignItems: "center",
    marginBottom: 25,
    borderWidth: 1,
    borderColor: "#C8E6C9",
    elevation: 4,
  },
  appTitle: { fontSize: 28, fontWeight: "900", color: "#1B5E20" },
  version: { fontSize: 14, color: "#2E7D32", marginTop: 5, fontWeight: "600" },
  section: { width: "100%", marginBottom: 25, paddingHorizontal: 10 },
  sectionTitle: { fontSize: 20, fontWeight: "bold", color: "#333", marginBottom: 10 },
  description: { fontSize: 15, lineHeight: 22, color: "#555", textAlign: "left" },
  uniCard: {
    width: "100%",
    backgroundColor: "#FFF",
    padding: 20,
    borderRadius: 15,
    borderLeftWidth: 5,
    borderLeftColor: "#FBC02D",
    marginBottom: 30,
    elevation: 2,
  },
  uniText: { fontSize: 14, color: "#777", fontWeight: "600" },
  mnsuam: { fontSize: 16, fontWeight: "bold", color: "#1B5E20", marginTop: 4 },
  button: {
    backgroundColor: "#1B5E20",
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 30,
    elevation: 5,
    marginTop: 10,
  },
  buttonText: { color: "#FFF", fontWeight: "bold", fontSize: 16 },
});
