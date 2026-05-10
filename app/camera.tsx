import { CameraView, useCameraPermissions } from "expo-camera";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Button,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useTranslation } from "../context/LanguageContext";
import { analyzeWheatPhoto, type WheatDiseaseAnalysis } from "../services/wheatDetectionLocal";

type AiBootState = { kind: "ready" };

export default function CameraScreen() {
  const cameraRef = useRef<CameraView | null>(null);
  const { t, language } = useTranslation();
  const [permission, requestPermission] = useCameraPermissions();
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(true);
  const [boot, setBoot] = useState<AiBootState>({ kind: "ready" });
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<WheatDiseaseAnalysis | null>(null);

  useEffect(() => {
    setBoot({ kind: "ready" }); // Local model always ready
  }, []);

  const takePicture = async () => {
    const cam = cameraRef.current as unknown as {
      takePictureAsync: (o?: object) => Promise<{ uri: string; base64?: string }>;
    } | null;
    if (!cam?.takePictureAsync) return;

    try {
      const data = await cam.takePictureAsync({ quality: 0.85, base64: true });
      setPhoto(data.uri);
      setPhotoBase64(data.base64 || null);
      setCameraActive(false);
      setResult(null);
    } catch (error) {
      console.warn(error);
      Alert.alert(t("camErrorTitle"), t("camErrorTakePicture"));
    }
  };

  const resetCamera = () => {
    setPhoto(null);
    setPhotoBase64(null);
    setCameraActive(true);
    setResult(null);
  };

  const analyzeDisease = async () => {
    if (!photoBase64) {
      Alert.alert(t("camErrorTitle"), t("camNoPhoto"));
      return;
    }

    setAnalyzing(true);
    try {
      const out = await analyzeWheatPhoto(photoBase64, language);
      setResult(out);
    } catch (err) {
      console.warn(err);
      Alert.alert(t("camInferenceFail"), err instanceof Error ? err.message : String(err));
    } finally {
      setAnalyzing(false);
    }
  };

  const statusLine = (): string => {
    return t("camAiReadyHint");
  };

  if (!permission) return <View />;

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>{t("camNeedPermission")}</Text>
        <Button onPress={requestPermission} title={t("camGrantPermission")} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {cameraActive ? (
        <CameraView style={styles.camera} facing="back" ref={cameraRef}>
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.captureButton} onPress={() => takePicture()}>
              <View style={styles.captureButtonInner} />
            </TouchableOpacity>
          </View>
        </CameraView>
      ) : (
        <ScrollView contentContainerStyle={styles.previewScroll} showsVerticalScrollIndicator={false}>
          {photo ? (
            <Image source={{ uri: photo }} style={styles.previewImage} />
          ) : (
            <Text style={styles.message}>{t("camNoPhoto")}</Text>
          )}

          <Text style={styles.statusText}>{statusLine()}</Text>

          {result && (
            <View style={styles.resultBox}>
              <Text style={styles.resultTitle}>{t("camAiResultTitle")}</Text>

              <Text style={styles.fieldLabel}>{t("camLikelyCrop")}</Text>
              <Text style={styles.fieldValue}>{result.crop}</Text>

              <Text style={styles.fieldLabel}>{t("camDiseaseLabel")}</Text>
              <Text style={styles.fieldValue}>{result.diseaseOrCondition}</Text>

              <Text style={styles.fieldLabel}>{t("camSeverityLabel")}</Text>
              <Text style={styles.fieldValue}>{result.severity}</Text>

              <Text style={styles.fieldLabel}>{t("camSymptomsLabel")}</Text>
              <Text style={styles.fieldBody}>{result.visibleSymptoms}</Text>

              <Text style={styles.fieldLabel}>{t("camActionsLabel")}</Text>
              {result.farmerActions.map((line, idx) => (
                <Text key={idx} style={styles.bullet}>
                  • {line}
                </Text>
              ))}

              <Text style={styles.fieldLabel}>{t("camPreventLabel")}</Text>
              <Text style={styles.fieldBody}>{result.preventiveNotes}</Text>

              <Text style={styles.fieldLabel}>{t("camConsultLabel")}</Text>
              <Text style={styles.fieldBody}>{result.whenToConsultExpert}</Text>

              <Text style={styles.fieldLabel}>{t("camAiConfidenceLabel")}</Text>
              <Text style={styles.confidence}>{result.confidenceNote}</Text>

              <Text style={styles.disclaimer}>{t("camAdviceOnly")}</Text>
            </View>
          )}

          <View style={styles.previewButtons}>
            <TouchableOpacity style={styles.retakeButton} onPress={resetCamera}>
              <Text style={styles.buttonText}>{t("camRetake")}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.analyzeButton, analyzing && styles.buttonDisabled]}
              onPress={() => analyzeDisease()}
              disabled={analyzing}
            >
              {analyzing ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>{t("camAnalyze")}</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", backgroundColor: "black" },
  previewScroll: { paddingBottom: 32, alignItems: "center" },
  message: { textAlign: "center", paddingBottom: 10, color: "white", paddingHorizontal: 16 },
  camera: { flex: 1 },
  buttonContainer: {
    flex: 1,
    backgroundColor: "transparent",
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 30,
  },
  captureButton: { alignSelf: "flex-end", alignItems: "center", marginBottom: 20 },
  captureButtonInner: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "white",
    borderWidth: 5,
    borderColor: "#ddd",
  },
  previewImage: {
    width: "100%",
    minHeight: 280,
    maxHeight: 360,
    resizeMode: "contain",
    marginTop: 24,
    borderRadius: 12,
  },
  previewButtons: { flexDirection: "row", justifyContent: "space-around", width: "100%", marginTop: 20 },
  retakeButton: { backgroundColor: "#555", paddingVertical: 14, paddingHorizontal: 28, borderRadius: 12 },
  analyzeButton: {
    backgroundColor: "#1B5E20",
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 12,
    minWidth: 140,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonDisabled: { opacity: 0.65 },
  buttonText: { color: "white", fontWeight: "bold", fontSize: 16 },
  statusText: { color: "#ccc", marginTop: 14, paddingHorizontal: 20, fontSize: 13, textAlign: "center" },
  resultBox: {
    width: "92%",
    marginTop: 16,
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#1a1f1d",
    borderWidth: 1,
    borderColor: "#2E7D32",
  },
  resultTitle: { color: "#A5D6A7", fontSize: 12, fontWeight: "800", textTransform: "uppercase", marginBottom: 12 },
  fieldLabel: { color: "#9E9E9E", fontSize: 11, fontWeight: "800", textTransform: "uppercase", marginTop: 10 },
  fieldValue: { color: "#FFF", fontSize: 17, fontWeight: "700", marginTop: 4 },
  fieldBody: { color: "#ECEFF1", fontSize: 14, marginTop: 4, lineHeight: 20 },
  bullet: { color: "#ECEFF1", fontSize: 14, marginTop: 4, marginLeft: 4, lineHeight: 20 },
  confidence: { color: "#FBC02D", fontSize: 14, marginTop: 6, fontWeight: "600", lineHeight: 20 },
  disclaimer: { color: "#78909C", fontSize: 11, marginTop: 16, fontStyle: "italic", textAlign: "center" },
});
