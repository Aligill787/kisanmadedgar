import { Stack } from "expo-router";
import { useTranslation } from "../../context/LanguageContext";

export default function CropDoctorLayout() {
  const { t } = useTranslation();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#1B5E20" },
        headerTintColor: "#FBC02D",
        headerTitleStyle: { fontWeight: "900", fontSize: 18 },
        headerTitleAlign: "center",
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="index" options={{ title: t("titleCropDoctor") }} />
      <Stack.Screen name="[crop]" options={{ title: t("titleDisease") }} />
      <Stack.Screen name="[crop]/[id]" options={{ title: "Treatment" }} />
    </Stack>
  );
}
