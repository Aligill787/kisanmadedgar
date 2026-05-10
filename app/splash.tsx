import { useRouter } from "expo-router";
import { useEffect } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { useTranslation } from "../context/LanguageContext";

export default function Splash() {
  const router = useRouter();
  const { t } = useTranslation();

  useEffect(() => {
    const timeout = setTimeout(() => {
      router.replace("/login");
    }, 2000);

    return () => clearTimeout(timeout);
  }, [router]);

  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/images/download.png")}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.title}>{t("splashTitle")}</Text>
      <Text style={styles.subtitle}>{t("splashSubtitle")}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1B5E20",
    paddingHorizontal: 24,
  },
  logo: {
    width: 160,
    height: 160,
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    color: "#FBC02D",
    fontWeight: "bold",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#FFF",
    marginTop: 10,
    fontWeight: "600",
    textAlign: "center",
  },
});
